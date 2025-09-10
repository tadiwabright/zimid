import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export async function GET() {
  try {
    // Verify citizen authentication
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is a citizen
    if (session.user.role !== 'citizen') {
      return NextResponse.json(
        { error: 'Access denied. Citizens only.' },
        { status: 403 }
      );
    }

    // Get QR code sessions for the citizen
    const qrSessions = await sql`
      SELECT 
        qcs.id,
        qcs.qr_data,
        qcs.purpose,
        qcs.generated_by,
        qcs.created_at,
        qcs.expires_at,
        qcs.used,
        qcs.used_at,
        u.first_name as staff_first_name,
        u.last_name as staff_last_name
      FROM qr_code_sessions qcs
      LEFT JOIN users u ON qcs.generated_by::uuid = u.id
      WHERE qcs.user_id = ${session.user.id}::uuid
      ORDER BY qcs.created_at DESC
      LIMIT 10
    `;

    const sessions = qrSessions.map((session) => ({
      id: session.id,
      qr_data: session.qr_data,
      purpose: session.purpose,
      generated_by: session.generated_by,
      staff_name:
        session.staff_first_name && session.staff_last_name
          ? `${session.staff_first_name} ${session.staff_last_name}`
          : 'Staff Member',
      created_at: session.created_at,
      expires_at: session.expires_at,
      used: session.used || false,
      used_at: session.used_at,
    }));

    return NextResponse.json({
      success: true,
      sessions: sessions,
    });
  } catch (error) {
    console.error('Error fetching citizen QR sessions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch QR sessions' },
      { status: 500 }
    );
  }
}
