import { NextResponse } from 'next/server';
import { getEvaluationsData, createEvaluation } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get('memberId');

    const evals = await getEvaluationsData(memberId);
    return NextResponse.json(
      { success: true, data: evals },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        }
      }
    );
  } catch (err) {
    console.error('API Error /api/evaluations:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      memberId,
      evaluatorId,
      evaluatorName,
      evaluatorRole,
      evaluatorType,
      periodId,
      period,
      scores,
      qualitative
    } = body;

    if (!memberId || !evaluatorType || !scores) {
      return NextResponse.json({
        success: false,
        error: 'Data penilaian tidak lengkap (memberId, evaluatorType, dan scores wajib disertakan).'
      }, { status: 400 });
    }

    const newEvaluation = await createEvaluation({
      memberId,
      evaluatorId,
      evaluatorName,
      evaluatorRole,
      evaluatorType,
      periodId,
      period,
      scores,
      qualitative
    });

    return NextResponse.json({ success: true, data: newEvaluation }, { status: 201 });
  } catch (err) {
    console.error('API Error POST /api/evaluations:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
