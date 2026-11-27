import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

async function exportData() {
  const p = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'dkm_penilaian',
    charset: 'utf8'
  });

  // Export members
  const [members] = await p.query(`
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

  // Export evaluations
  const [evals] = await p.query(`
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
    ORDER BY e.created_at DESC
  `);

  // Detail scores
  const [scoreRows] = await p.query(`
    SELECT 
      es.evaluation_id, 
      es.criteria_id, 
      c.code as criteria_code, 
      es.score 
    FROM evaluation_scores es
    JOIN criteria c ON es.criteria_id = c.id
  `);

  const scoresByEval = {};
  scoreRows.forEach(sr => {
    if (!scoresByEval[sr.evaluation_id]) scoresByEval[sr.evaluation_id] = {};
    scoresByEval[sr.evaluation_id][sr.criteria_code] = sr.score;
  });

  const fullEvals = evals.map(e => ({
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

  fs.writeFileSync('./data/members.json', JSON.stringify(members, null, 2));
  fs.writeFileSync('./data/evaluations.json', JSON.stringify(fullEvals, null, 2));

  console.log(`Successfully exported ${members.length} members and ${fullEvals.length} evaluations!`);
  await p.end();
}

exportData().catch(console.error);
