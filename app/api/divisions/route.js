import { NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const rows = await query(`
      SELECT 
        d.id, 
        d.code, 
        d.name, 
        d.description,
        COUNT(m.id) as total_members
      FROM divisions d
      LEFT JOIN members m ON m.division_id = d.id
      GROUP BY d.id
      ORDER BY d.id ASC
    `);

    return NextResponse.json(
      { success: true, data: rows },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        }
      }
    );
  } catch (err) {
    console.error('API Error /api/divisions:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
