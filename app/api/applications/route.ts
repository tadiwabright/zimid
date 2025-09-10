import { type NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { sql } from '@/lib/database';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Parse JSON data (no more file uploads)
    const applicationData = await request.json();

    // Validate required fields
    if (!applicationData.firstName || !applicationData.lastName || !applicationData.email) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Set default nationality if not provided
    applicationData.nationality = applicationData.nationality || 'Zimbabwean';

    const applicationId = uuidv4();

    // Insert into database
    await sql`
      INSERT INTO applications (
        id, user_id, type, status, personal_info, selected_office, 
        submitted_at, updated_at, digital_id_generated
      ) VALUES (
        ${applicationId}, 
        ${session.user.id}, 
        ${applicationData.type}, 
        'submitted',
        ${JSON.stringify({
          firstName: applicationData.firstName,
          middleName: applicationData.middleName,
          lastName: applicationData.lastName,
          maidenName: applicationData.maidenName,
          alias: applicationData.alias,
          gender: applicationData.gender,
          dateOfBirth: applicationData.dateOfBirth,
          placeOfBirth: applicationData.placeOfBirth,
          nationality: applicationData.nationality,
          phoneNumber: applicationData.phoneNumber,
          email: applicationData.email,
          currentAddress: applicationData.currentAddress,
          permanentAddress: applicationData.permanentAddress,
          relativeFullName: applicationData.relativeFullName,
          relationship: applicationData.relationship,
          relativeIdNumber: applicationData.relativeIdNumber,
        })},
        ${applicationData.selectedOffice},
        NOW(),
        NOW(),
        false
      )
    `;

    // Send confirmation email using notification service
    try {
      const { NotificationService } = await import(
        '@/lib/services/notification.service'
      );
      const notificationService = NotificationService.getInstance();

      await notificationService.sendApplicationSubmitted(
        session.user.id,
        applicationId
      );
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
      // Continue with response even if email fails
    }

    return NextResponse.json({
      id: applicationId,
      message: 'Application submitted successfully',
    });
  } catch (error) {
    console.error('Application submission error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    );
  }
}

// ... keep your existing GET handler ...

export async function GET() {
  try {
    // Verify authentication
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const applications = await sql`
      SELECT id, type, status, submitted_at, updated_at, digital_id_generated
      FROM applications 
      WHERE user_id = ${session.user.id}
      ORDER BY submitted_at DESC
    `;

    return NextResponse.json({ applications });
  } catch (error) {
    console.error('Applications fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
