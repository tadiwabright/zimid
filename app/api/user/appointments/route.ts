import { NextResponse } from 'next/server';
import { query } from '@/lib/database';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await query(
      `SELECT 
        a.id,
        o.name as office,
        a.date,
        a.time,
        a.type,
        a.status
      FROM appointments a
      JOIN offices o ON a.office_id = o.id
      WHERE a.user_id = $1
      ORDER BY a.date, a.time`,
      [session.user.id]
    );

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Failed to fetch appointments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch appointments' },
      { status: 500 }
    );
  }
}
