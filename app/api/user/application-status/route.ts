import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const applicationId = searchParams.get('applicationId');

    if (applicationId) {
      // Get specific application status
      const applicationResult = await sql`
        SELECT 
          a.id,
          a.application_type,
          a.status,
          a.submitted_at,
          a.updated_at,
          a.type,
          a.personal_info,
          a.documents,
          a.selected_office,
          a.estimated_completion,
          a.digital_id_generated,
          a.reference_number,
          a.payment_status,
          a.payment_reference,
          a.payment_amount,
          a.ocr_processed,
          a.ocr_processed_at,
          a.ocr_confidence_score,
          ap.appointment_date,
          ap.appointment_time,
          ap.status as appointment_status,
          u.first_name as staff_first_name,
          u.last_name as staff_last_name
        FROM applications a
        LEFT JOIN appointments ap ON a.id = ap.application_id
        LEFT JOIN users u ON ap.user_id = u.id
        WHERE a.id = ${applicationId} AND a.user_id = ${session.user.id}
      `;

      if (applicationResult.length === 0) {
        return NextResponse.json(
          { error: 'Application not found' },
          { status: 404 }
        );
      }

      const application = applicationResult[0];

      // Get application timeline
      const timelineResult = await sql`
        SELECT 
          action,
          details,
          performed_at,
          performed_by
        FROM application_timeline
        WHERE application_id = ${applicationId}
        ORDER BY performed_at DESC
      `;

      return NextResponse.json({
        success: true,
        application: {
          ...application,
          timeline: timelineResult,
        },
      });
    } else {
      // Get all applications for the user
      const applicationsResult = await sql`
        SELECT 
          a.id,
          a.application_type,
          a.type,
          a.status,
          a.submitted_at,
          a.updated_at,
          ap.appointment_date,
          ap.appointment_time
        FROM applications a
        LEFT JOIN appointments ap ON a.id = ap.application_id
        WHERE a.user_id = ${session.user.id}
        ORDER BY a.submitted_at DESC
      `;

      return NextResponse.json({
        success: true,
        applications: applicationsResult,
      });
    }
  } catch (error) {
    console.error('Error fetching application status:', error);
    return NextResponse.json(
      { error: 'Failed to fetch application status' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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

    const { applicationId, action, details } = await request.json();

    if (!applicationId || !action) {
      return NextResponse.json(
        {
          error: 'Application ID and action are required',
        },
        { status: 400 }
      );
    }

    // Verify application belongs to user
    const applicationResult = await sql`
      SELECT id, status FROM applications 
      WHERE id = ${applicationId} AND user_id = ${session.user.id}
    `;

    if (applicationResult.length === 0) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    // Add timeline entry
    await sql`
      INSERT INTO application_timeline (
        id, application_id, action, details, performed_by, performed_at
      ) VALUES (
        gen_random_uuid(), 
        ${applicationId}, 
        ${action}, 
        ${details || ''}, 
        ${session.user.id}, 
        NOW()
      )
    `;

    return NextResponse.json({
      success: true,
      message: 'Timeline updated successfully',
    });
  } catch (error) {
    console.error('Error updating application timeline:', error);
    return NextResponse.json(
      { error: 'Failed to update application timeline' },
      { status: 500 }
    );
  }
}
