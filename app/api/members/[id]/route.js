import { NextResponse } from 'next/server';
import { getMemberById, computeMemberEvaluationStats } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request, { params }) {
  try {
    const id = Number(params.id);
    const member = await getMemberById(id);

    if (!member) {
      return NextResponse.json({ success: false, error: 'Anggota tidak ditemukan.' }, { status: 404 });
    }

    const stats = await computeMemberEvaluationStats(id);
    return NextResponse.json(
      {
        success: true,
        data: {
          ...member,
          stats
        }
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        }
      }
    );
  } catch (err) {
    console.error('API Error /api/members/[id]:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
