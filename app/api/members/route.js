import { NextResponse } from 'next/server';
import { getAllMembersWithStats, createMember } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const division = searchParams.get('division') || '';
    const search = searchParams.get('search') || '';

    const members = await getAllMembersWithStats(division, search);
    return NextResponse.json(
      { success: true, data: members },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        }
      }
    );
  } catch (err) {
    console.error('API Error /api/members:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, role, division, avatar, instagram, is_leader } = body;

    if (!name || !role || !division) {
      return NextResponse.json({ success: false, error: 'Nama, jabatan, dan divisi wajib diisi.' }, { status: 400 });
    }

    const newMember = await createMember({
      name,
      role,
      division,
      avatar,
      instagram,
      is_leader
    });

    return NextResponse.json({ success: true, data: newMember }, { status: 201 });
  } catch (err) {
    console.error('API Error POST /api/members:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
