import { NextResponse } from 'next/server';
import { getOverallDashboardStats } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const stats = await getOverallDashboardStats();
    return NextResponse.json(
      { success: true, data: stats },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        }
      }
    );
  } catch (err) {
    console.error('API Error /api/stats:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
