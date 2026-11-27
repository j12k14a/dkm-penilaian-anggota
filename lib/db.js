import { query } from './mysql';
import { CRITERIA_DEFINITIONS, calculateWeightedScore, getPredicate } from './criteria';

export { CRITERIA_DEFINITIONS, calculateWeightedScore, getPredicate };

// Retrieve all members from MySQL with division JOIN
export async function getMembersData() {
  try {
    const rows = await query(`
      SELECT 
        m.id, 
        m.name, 
        m.role, 
        m.division_id,
        d.name as division, 
        d.code as division_code,
        m.avatar, 
        m.instagram, 
        m.is_leader = 1 as is_leader, 
        m.status, 
        m.created_at 
      FROM members m
      JOIN divisions d ON m.division_id = d.id
      ORDER BY m.id ASC
    `);
    return rows;
  } catch (err) {
    console.error('MySQL error in getMembersData:', err);
    throw err;
  }
}

// Retrieve single member by ID
export async function getMemberById(id) {
  try {
    const rows = await query(`
      SELECT 
        m.id, 
        m.name, 
        m.role, 
        m.division_id,
        d.name as division, 
        d.code as division_code,
        m.avatar, 
        m.instagram, 
        m.is_leader = 1 as is_leader, 
        m.status, 
        m.created_at 
      FROM members m
      JOIN divisions d ON m.division_id = d.id
      WHERE m.id = ?
    `, [Number(id)]);
    return rows.length > 0 ? rows[0] : null;
  } catch (err) {
    console.error(`MySQL error in getMemberById(${id}):`, err);
    throw err;
  }
}

// Create new member in MySQL
export async function createMember({ name, role, division, division_id, avatar, instagram, is_leader }) {
  try {
    let resolvedDivId = division_id;
    if (!resolvedDivId && division) {
      const divRows = await query(`SELECT id FROM divisions WHERE LOWER(name) = LOWER(?) LIMIT 1`, [division]);
      if (divRows.length > 0) {
        resolvedDivId = divRows[0].id;
      } else {
        resolvedDivId = 1;
      }
    }

    const result = await query(`
      INSERT INTO members (name, role, division_id, avatar, instagram, is_leader)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      name,
      role,
      resolvedDivId || 1,
      avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=0066ff`,
      instagram || '',
      is_leader ? 1 : 0
    ]);

    return getMemberById(result.insertId);
  } catch (err) {
    console.error('MySQL error in createMember:', err);
    throw err;
  }
}

// Retrieve evaluations with normalized criteria scores & period JOIN
export async function getEvaluationsData(memberId = null) {
  try {
    let sql = `
      SELECT 
        e.id, 
        e.member_id as memberId, 
        e.evaluator_id as evaluatorId,
        e.evaluator_name as evaluatorName, 
        e.evaluator_role as evaluatorRole, 
        e.evaluator_type as evaluatorType, 
        e.period_id as periodId,
        p.name as period, 
        e.weighted_score as weightedScore, 
        e.strengths, 
        e.improvements, 
        e.created_at as createdAt 
      FROM evaluations e
      JOIN evaluation_periods p ON e.period_id = p.id
    `;
    const params = [];
    if (memberId) {
      sql += ` WHERE e.member_id = ?`;
      params.push(Number(memberId));
    }
    sql += ` ORDER BY e.created_at DESC`;

    const evals = await query(sql, params);
    if (evals.length === 0) return [];

    // Fetch detail scores from normalized evaluation_scores table
    const evalIds = evals.map(e => e.id);
    const placeholders = evalIds.map(() => '?').join(',');
    const scoreRows = await query(`
      SELECT 
        es.evaluation_id, 
        es.criteria_id, 
        c.code as criteria_code, 
        es.score 
      FROM evaluation_scores es
      JOIN criteria c ON es.criteria_id = c.id
      WHERE es.evaluation_id IN (${placeholders})
    `, evalIds);

    const scoresByEval = {};
    scoreRows.forEach(sr => {
      if (!scoresByEval[sr.evaluation_id]) scoresByEval[sr.evaluation_id] = {};
      scoresByEval[sr.evaluation_id][sr.criteria_code] = sr.score;
    });

    return evals.map(e => ({
      id: e.id,
      memberId: e.memberId,
      evaluatorId: e.evaluatorId,
      evaluatorName: e.evaluatorName,
      evaluatorRole: e.evaluatorRole,
      evaluatorType: e.evaluatorType,
      periodId: e.periodId,
      period: e.period,
      scores: scoresByEval[e.id] || {
        discipline: 3,
        execution: 3,
        teamwork: 3,
        initiative: 3,
        ethics: 3
      },
      weightedScore: Number(e.weightedScore),
      qualitative: {
        strengths: e.strengths || '',
        improvements: e.improvements || ''
      },
      createdAt: e.createdAt
    }));
  } catch (err) {
    console.error('MySQL error in getEvaluationsData:', err);
    throw err;
  }
}

// Insert new evaluation into MySQL with normalized score rows
export async function createEvaluation({
  memberId,
  evaluatorId = null,
  evaluatorName,
  evaluatorRole,
  evaluatorType,
  periodId = null,
  period = 'Tengah Periode 2026/2027',
  scores,
  qualitative
}) {
  try {
    const id = `eval-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const weightedScore = calculateWeightedScore(scores);

    // Resolve period_id
    let resolvedPeriodId = periodId;
    if (!resolvedPeriodId) {
      const periodRows = await query(`SELECT id FROM evaluation_periods WHERE is_active = 1 LIMIT 1`);
      resolvedPeriodId = periodRows.length > 0 ? periodRows[0].id : 1;
    }

    // Resolve evaluator_id if matching member exists
    let resolvedEvaluatorId = evaluatorId;
    if (!resolvedEvaluatorId && evaluatorName) {
      const memberRows = await query(`SELECT id FROM members WHERE LOWER(name) = LOWER(?) LIMIT 1`, [evaluatorName.trim()]);
      if (memberRows.length > 0) resolvedEvaluatorId = memberRows[0].id;
    }

    // Insert evaluation header
    await query(`
      INSERT INTO evaluations 
      (id, member_id, evaluator_id, period_id, evaluator_name, evaluator_role, evaluator_type, weighted_score, strengths, improvements)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      id,
      Number(memberId),
      resolvedEvaluatorId,
      resolvedPeriodId,
      evaluatorName || (evaluatorType === 'SELF' ? 'Evaluasi Mandiri' : 'Anonim / Tim Penguji'),
      evaluatorRole || (evaluatorType === 'LEADER' ? 'Pimpinan / BPH' : 'Rekan Anggota'),
      evaluatorType,
      weightedScore,
      qualitative?.strengths || '',
      qualitative?.improvements || ''
    ]);

    // Insert individual criteria score rows into evaluation_scores
    const criteriaRows = await query(`SELECT id, code FROM criteria`);
    for (const c of criteriaRows) {
      const val = Number(scores[c.code]) || 3;
      await query(`
        INSERT INTO evaluation_scores (evaluation_id, criteria_id, score)
        VALUES (?, ?, ?)
      `, [id, c.id, val]);
    }

    return {
      id,
      memberId: Number(memberId),
      evaluatorId: resolvedEvaluatorId,
      evaluatorName,
      evaluatorRole,
      evaluatorType,
      period,
      scores,
      weightedScore,
      qualitative,
      createdAt: new Date().toISOString()
    };
  } catch (err) {
    console.error('MySQL error in createEvaluation:', err);
    throw err;
  }
}

// Compute 360-degree aggregated score for a member
export async function computeMemberEvaluationStats(memberId) {
  const evals = await getEvaluationsData(memberId);

  if (evals.length === 0) {
    return {
      evaluated: false,
      count: 0,
      overallScore: 0,
      leaderScore: null,
      peerScore: null,
      selfScore: null,
      predicate: { grade: '-', label: 'Belum Dinilai', color: 'text-slate-500 bg-slate-100 border-slate-200' },
      criteriaBreakdown: CRITERIA_DEFINITIONS.map(c => ({
        key: c.key,
        name: c.name,
        weight: c.weight * 100,
        score: 0,
        rawAvg: 0
      })),
      reviews: []
    };
  }

  const leaderEvals = evals.filter(e => e.evaluatorType === 'LEADER');
  const peerEvals = evals.filter(e => e.evaluatorType === 'PEER');
  const selfEvals = evals.filter(e => e.evaluatorType === 'SELF');

  const calcGroupAvg = (group) => {
    if (group.length === 0) return null;
    const sum = group.reduce((acc, curr) => acc + curr.weightedScore, 0);
    return Math.round((sum / group.length) * 10) / 10;
  };

  const leaderAvg = calcGroupAvg(leaderEvals);
  const peerAvg = calcGroupAvg(peerEvals);
  const selfAvg = calcGroupAvg(selfEvals);

  // 360 Weighting: Leader 50%, Peer 35%, Self 15%
  let totalWeight = 0;
  let weightedSum = 0;

  if (leaderAvg !== null) {
    weightedSum += leaderAvg * 0.50;
    totalWeight += 0.50;
  }
  if (peerAvg !== null) {
    weightedSum += peerAvg * 0.35;
    totalWeight += 0.35;
  }
  if (selfAvg !== null) {
    weightedSum += selfAvg * 0.15;
    totalWeight += 0.15;
  }

  const overallScore = totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 10) / 10 : 0;

  // Criteria breakdown across all evaluations
  const criteriaBreakdown = CRITERIA_DEFINITIONS.map(c => {
    let sum = 0;
    evals.forEach(e => {
      sum += (e.scores[c.key] || 3);
    });
    const avgRaw = sum / evals.length; // 1-5 scale
    const avgPercent = Math.round((avgRaw * 20) * 10) / 10; // 0-100 scale
    return {
      key: c.key,
      name: c.name,
      weight: c.weight * 100,
      score: avgPercent,
      rawAvg: Math.round(avgRaw * 10) / 10
    };
  });

  return {
    evaluated: true,
    count: evals.length,
    overallScore,
    leaderScore: leaderAvg,
    peerScore: peerAvg,
    selfScore: selfAvg,
    leaderCount: leaderEvals.length,
    peerCount: peerEvals.length,
    selfCount: selfEvals.length,
    predicate: getPredicate(overallScore),
    criteriaBreakdown,
    reviews: evals
  };
}

// Retrieve all members with 360 stats
export async function getAllMembersWithStats(divisionFilter = '', search = '') {
  const members = await getMembersData();
  const allEvals = await getEvaluationsData();

  // Map evals by memberId for quick lookup
  const evalsByMember = {};
  allEvals.forEach(e => {
    if (!evalsByMember[e.memberId]) evalsByMember[e.memberId] = [];
    evalsByMember[e.memberId].push(e);
  });

  const results = members.map(m => {
    const memberEvals = evalsByMember[m.id] || [];
    let stats;
    if (memberEvals.length === 0) {
      stats = {
        evaluated: false,
        count: 0,
        overallScore: 0,
        leaderScore: null,
        peerScore: null,
        selfScore: null,
        predicate: { grade: '-', label: 'Belum Dinilai', color: 'text-slate-500 bg-slate-100 border-slate-200' },
        criteriaBreakdown: CRITERIA_DEFINITIONS.map(c => ({
          key: c.key,
          name: c.name,
          weight: c.weight * 100,
          score: 0,
          rawAvg: 0
        })),
        reviews: []
      };
    } else {
      const leaderEvals = memberEvals.filter(e => e.evaluatorType === 'LEADER');
      const peerEvals = memberEvals.filter(e => e.evaluatorType === 'PEER');
      const selfEvals = memberEvals.filter(e => e.evaluatorType === 'SELF');

      const calcGroupAvg = (group) => {
        if (group.length === 0) return null;
        const sum = group.reduce((acc, curr) => acc + curr.weightedScore, 0);
        return Math.round((sum / group.length) * 10) / 10;
      };

      const leaderAvg = calcGroupAvg(leaderEvals);
      const peerAvg = calcGroupAvg(peerEvals);
      const selfAvg = calcGroupAvg(selfEvals);

      let totalWeight = 0;
      let weightedSum = 0;

      if (leaderAvg !== null) {
        weightedSum += leaderAvg * 0.50;
        totalWeight += 0.50;
      }
      if (peerAvg !== null) {
        weightedSum += peerAvg * 0.35;
        totalWeight += 0.35;
      }
      if (selfAvg !== null) {
        weightedSum += selfAvg * 0.15;
        totalWeight += 0.15;
      }

      const overallScore = totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 10) / 10 : 0;

      const criteriaBreakdown = CRITERIA_DEFINITIONS.map(c => {
        let sum = 0;
        memberEvals.forEach(e => {
          sum += (e.scores[c.key] || 3);
        });
        const avgRaw = sum / memberEvals.length;
        const avgPercent = Math.round((avgRaw * 20) * 10) / 10;
        return {
          key: c.key,
          name: c.name,
          weight: c.weight * 100,
          score: avgPercent,
          rawAvg: Math.round(avgRaw * 10) / 10
        };
      });

      stats = {
        evaluated: true,
        count: memberEvals.length,
        overallScore,
        leaderScore: leaderAvg,
        peerScore: peerAvg,
        selfScore: selfAvg,
        leaderCount: leaderEvals.length,
        peerCount: peerEvals.length,
        selfCount: selfEvals.length,
        predicate: getPredicate(overallScore),
        criteriaBreakdown,
        reviews: memberEvals
      };
    }

    return {
      ...m,
      stats
    };
  });

  let filtered = results;
  if (divisionFilter && divisionFilter !== 'Semua') {
    filtered = filtered.filter(m => m.division.toLowerCase() === divisionFilter.toLowerCase());
  }
  if (search && search.trim() !== '') {
    const q = search.toLowerCase().trim();
    filtered = filtered.filter(m => 
      m.name.toLowerCase().includes(q) || 
      m.role.toLowerCase().includes(q) || 
      m.division.toLowerCase().includes(q)
    );
  }

  return filtered;
}

// Retrieve overall dashboard statistics
export async function getOverallDashboardStats() {
  const members = await getMembersData();
  const evaluations = await getEvaluationsData();

  const membersWithStats = await getAllMembersWithStats();
  const evaluatedMembers = membersWithStats.filter(m => m.stats.evaluated);

  const evaluatedCount = evaluatedMembers.length;
  const totalMembers = members.length;
  const completionPercentage = totalMembers > 0 ? Math.round((evaluatedCount / totalMembers) * 100) : 0;

  const totalScoreSum = evaluatedMembers.reduce((acc, curr) => acc + curr.stats.overallScore, 0);
  const averageScore = evaluatedCount > 0 ? Math.round((totalScoreSum / evaluatedCount) * 10) / 10 : 0;

  // Division summary
  const divisionMap = {};
  membersWithStats.forEach(m => {
    if (!divisionMap[m.division]) {
      divisionMap[m.division] = {
        name: m.division,
        total: 0,
        evaluated: 0,
        scoreSum: 0
      };
    }
    divisionMap[m.division].total += 1;
    if (m.stats.evaluated) {
      divisionMap[m.division].evaluated += 1;
      divisionMap[m.division].scoreSum += m.stats.overallScore;
    }
  });

  const divisionStats = Object.values(divisionMap).map(d => ({
    name: d.name,
    total: d.total,
    evaluated: d.evaluated,
    averageScore: d.evaluated > 0 ? Math.round((d.scoreSum / d.evaluated) * 10) / 10 : 0,
    completionPercentage: Math.round((d.evaluated / d.total) * 100)
  })).sort((a, b) => b.averageScore - a.averageScore);

  // Leaderboard / Top Members
  const topMembers = membersWithStats
    .filter(m => m.stats.evaluated)
    .sort((a, b) => b.stats.overallScore - a.stats.overallScore)
    .slice(0, 10);

  return {
    totalMembers,
    evaluatedCount,
    pendingCount: totalMembers - evaluatedCount,
    completionPercentage,
    totalEvaluations: evaluations.length,
    averageScore,
    overallPredicate: getPredicate(averageScore),
    divisionStats,
    topMembers
  };
}
