import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export async function GET() {
  try {
    // Verify user authentication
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

    const applicationsResult = await sql`
      SELECT 
        a.id,
        a.application_type,
        a.type,
        a.status,
        a.submitted_at,
        a.updated_at,
        ap.appointment_date,
        ap.appointment_time,
        CASE
          WHEN a.status = 'submitted' THEN 20
          WHEN a.status = 'under-review' THEN 40
          WHEN a.status = 'approved' THEN 60
          WHEN a.status = 'biometric-pending' THEN 80
          WHEN a.status = 'completed' THEN 100
          ELSE 0
        END as progress,
        CASE
          WHEN a.status = 'submitted' THEN 'Document verification'
          WHEN a.status = 'under-review' THEN 'Application review'
          WHEN a.status = 'approved' THEN 'Biometric appointment'
          WHEN a.status = 'biometric-pending' THEN 'ID card production'
          ELSE null
        END as next_step
      FROM applications a
      LEFT JOIN appointments ap ON a.id = ap.application_id
      WHERE a.user_id = ${session.user.id}
      ORDER BY a.submitted_at DESC
    `;

    return NextResponse.json({
      success: true,
      applications: applicationsResult,
    });
  } catch (error) {
    console.error('Failed to fetch applications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    );
  }
}
