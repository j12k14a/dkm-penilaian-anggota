import initialMembers from '@/data/members.json';
import initialEvaluations from '@/data/evaluations.json';
import { CRITERIA_DEFINITIONS, calculateWeightedScore, getPredicate } from './criteria';

export { CRITERIA_DEFINITIONS, calculateWeightedScore, getPredicate };

const STORAGE_KEY = 'dkm_evaluations_v2';

export function getStoredEvaluations() {
  if (typeof window === 'undefined') {
    return initialEvaluations;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialEvaluations));
      return initialEvaluations;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : initialEvaluations;
  } catch (err) {
    console.error('Error reading evaluations from localStorage:', err);
    return initialEvaluations;
  }
}

export function saveClientEvaluation({
  memberId,
  evaluatorId = null,
  evaluatorName = '',
  evaluatorRole = '',
  evaluatorType = 'LEADER',
  period = 'Tengah Periode 2026/2027',
  scores,
  qualitative = {}
}) {
  const weightedScore = calculateWeightedScore(scores);
  const newEval = {
    id: `eval-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    memberId: Number(memberId),
    evaluatorId,
    evaluatorName: evaluatorName || (evaluatorType === 'SELF' ? 'Evaluasi Mandiri' : 'Anonim / Tim Penguji'),
    evaluatorRole: evaluatorRole || (evaluatorType === 'LEADER' ? 'Pimpinan / BPH' : 'Rekan Anggota'),
    evaluatorType,
    period,
    scores: {
      discipline: Number(scores.discipline) || 3,
      execution: Number(scores.execution) || 3,
      teamwork: Number(scores.teamwork) || 3,
      initiative: Number(scores.initiative) || 3,
      ethics: Number(scores.ethics) || 3,
    },
    weightedScore,
    qualitative: {
      strengths: qualitative?.strengths || '',
      improvements: qualitative?.improvements || ''
    },
    createdAt: new Date().toISOString()
  };

  if (typeof window !== 'undefined') {
    try {
      const current = getStoredEvaluations();
      const updated = [newEval, ...current];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('dkm_evaluation_updated', { detail: newEval }));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }

  return newEval;
}

export function computeMemberStats(memberId, allEvals) {
  const evals = (allEvals || getStoredEvaluations()).filter(e => Number(e.memberId) === Number(memberId));

  if (evals.length === 0) {
    return {
      evaluated: false,
      count: 0,
      overallScore: 0,
      leaderScore: null,
      peerScore: null,
      selfScore: null,
      leaderCount: 0,
      peerCount: 0,
      selfCount: 0,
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

  const criteriaBreakdown = CRITERIA_DEFINITIONS.map(c => {
    let sum = 0;
    evals.forEach(e => {
      sum += (e.scores[c.key] || 3);
    });
    const avgRaw = sum / evals.length;
    const avgPercent = Math.round((avgRaw * 20) * 10) / 10;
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

export function getClientMemberById(id) {
  const member = initialMembers.find(m => Number(m.id) === Number(id));
  if (!member) return null;
  const stats = computeMemberStats(id);
  return {
    ...member,
    stats
  };
}

export function getClientMembersWithStats(divisionFilter = '', search = '') {
  const evals = getStoredEvaluations();
  const evalsByMember = {};
  evals.forEach(e => {
    if (!evalsByMember[e.memberId]) evalsByMember[e.memberId] = [];
    evalsByMember[e.memberId].push(e);
  });

  const results = initialMembers.map(m => {
    const stats = computeMemberStats(m.id, evals);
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

export function getClientDashboardStats() {
  const membersWithStats = getClientMembersWithStats();
  const evaluations = getStoredEvaluations();
  const evaluatedMembers = membersWithStats.filter(m => m.stats.evaluated);

  const evaluatedCount = evaluatedMembers.length;
  const totalMembers = membersWithStats.length;
  const completionPercentage = totalMembers > 0 ? Math.round((evaluatedCount / totalMembers) * 100) : 0;

  const totalScoreSum = evaluatedMembers.reduce((acc, curr) => acc + curr.stats.overallScore, 0);
  const averageScore = evaluatedCount > 0 ? Math.round((totalScoreSum / evaluatedCount) * 10) / 10 : 0;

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
