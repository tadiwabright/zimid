import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { sql } from '@/lib/database';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Await params before accessing properties (Next.js 15 requirement)
    const resolvedParams = await params;
    const applicationId = resolvedParams.id;

    console.log('API: Fetching application details for ID:', applicationId);

    // Verify authentication
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Fetch application details
    const application = await sql`
      SELECT 
        a.id,
        a.type,
        a.status,
        a.personal_info,
        a.selected_office,
        a.submitted_at,
        a.updated_at,
        a.digital_id_generated,
        ap.appointment_date,
        ap.appointment_time
      FROM applications a
      LEFT JOIN appointments ap ON a.id = ap.application_id
      WHERE a.id = ${applicationId} AND a.user_id = ${session.user.id}
    `;

    if (application.length === 0) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    const app = application[0];

    // Parse personal info if it's a string
    let personalInfo = app.personal_info;
    if (typeof personalInfo === 'string') {
      try {
        personalInfo = JSON.parse(personalInfo);
      } catch (e) {
        console.error('Error parsing personal_info:', e);
        personalInfo = {};
      }
    }

    // Create timeline based on status
    const timeline = [];
    timeline.push({
      action: 'Application Submitted',
      details: 'Your application was successfully submitted for review',
      performed_at: app.submitted_at,
      performed_by: 'System',
    });

    if (app.status === 'under-review') {
      timeline.push({
        action: 'Under Review',
        details: 'Your application is being reviewed by our staff',
        performed_at: app.updated_at,
        performed_by: 'Staff',
      });
    } else if (app.status === 'approved') {
      timeline.push({
        action: 'Application Approved',
        details:
          'Your application has been approved. You can now book a biometric appointment.',
        performed_at: app.updated_at,
        performed_by: 'Staff',
      });
    } else if (app.status === 'completed') {
      timeline.push({
        action: 'Application Completed',
        details:
          'Your digital ID has been generated and is ready for download.',
        performed_at: app.updated_at,
        performed_by: 'System',
      });
    }

    if (app.appointment_date) {
      timeline.push({
        action: 'Appointment Scheduled',
        details: `Biometric appointment scheduled for ${new Date(app.appointment_date).toLocaleDateString()}`,
        performed_at: app.appointment_date,
        performed_by: 'System',
      });
    }

    // Determine next steps
    let nextStep = '';
    let estimatedCompletion = '';

    const submittedDate = new Date(app.submitted_at);
    const daysToAdd =
      app.status === 'completed'
        ? 0
        : app.status === 'approved'
          ? 7
          : app.status === 'under-review'
            ? 14
            : 21;

    const estimated = new Date(submittedDate);
    estimated.setDate(estimated.getDate() + daysToAdd);
    estimatedCompletion = estimated.toISOString().split('T')[0];

    switch (app.status) {
      case 'submitted':
        nextStep = 'Document Review';
        break;
      case 'under-review':
        nextStep = 'Biometric Appointment';
        break;
      case 'approved':
        nextStep = 'Biometric Collection';
        break;
      case 'completed':
        nextStep = 'Ready for Collection';
        break;
      default:
        nextStep = 'Pending Review';
    }

    const response = {
      id: app.id,
      type: app.type,
      status: app.status,
      personalInfo,
      selectedOffice: app.selected_office,
      submittedAt: app.submitted_at,
      updatedAt: app.updated_at,
      digitalIdGenerated: app.digital_id_generated,
      appointment: app.appointment_date
        ? {
            date: app.appointment_date,
            time: app.appointment_time,
            notes: null, // Notes field not available yet
          }
        : null,
      timeline,
      nextStep,
      estimatedCompletion,
      progress:
        app.status === 'submitted'
          ? 25
          : app.status === 'under-review'
            ? 50
            : app.status === 'approved'
              ? 75
              : app.status === 'completed'
                ? 100
                : 0,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Application details fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
