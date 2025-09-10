import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';
import { sql } from '@/lib/database';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/nextauth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  console.log('=== API Route Start ===');

  // Await params before accessing properties (Next.js 15 requirement)
  const resolvedParams = await params;
  const applicationId = resolvedParams.id;

  console.log('API Route called for application ID:', applicationId);

  try {
    console.log('Starting try block...');
    // Verify staff authentication using NextAuth session
    const session = await getServerSession(authOptions);
    console.log('Session in API:', session);

    if (!session || !session.user) {
      console.log('No session found or user missing');
      return NextResponse.json(
        { success: false, message: 'Unauthorized - Please login again' },
        { status: 401 }
      );
    }

    // Verify user has staff permissions
    const userRole = session.user.role;
    if (!userRole || userRole === 'citizen') {
      return NextResponse.json(
        {
          success: false,
          message: 'Access denied - Staff permissions required',
        },
        { status: 403 }
      );
    }
    console.log('Authentication successful for user:', userRole);
    console.log('Fetching application with ID:', applicationId);

    // Get detailed application information
    const applicationResults = await sql`
      SELECT 
        a.id,
        a.user_id as "userId",
        COALESCE(a.type, 'unknown') as "applicationType",
        COALESCE(a.status, 'pending') as "status",
        a.personal_info,
        a.documents,
        a.staff_notes,
        a.submitted_at as "submittedAt",
        a.updated_at as "updatedAt",
        u.email as "userEmail",
        u.first_name as "userFirstName",
        u.last_name as "userLastName"
      FROM applications a
      LEFT JOIN users u ON a.user_id = u.id
      WHERE a.id = ${applicationId}
    `;

    console.log('Query results:', applicationResults);

    if (applicationResults.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Application not found' },
        { status: 404 }
      );
    }

    const application = applicationResults[0];
    console.log('Found application:', application);

    // Parse personal info safely
    console.log('Parsing personal_info...');
    let personalInfo: Record<string, unknown> = {};
    try {
      if (application.personal_info) {
        console.log(
          'personal_info exists, type:',
          typeof application.personal_info
        );
        if (typeof application.personal_info === 'string') {
          personalInfo = JSON.parse(application.personal_info);
        } else if (typeof application.personal_info === 'object') {
          personalInfo = application.personal_info;
        }
      }
      console.log('Parsed personal_info successfully:', personalInfo);
    } catch (e) {
      console.log('Could not parse personal_info:', e);
      personalInfo = {};
    }

    // Parse documents safely
    let documents: Record<string, unknown> = {};
    try {
      if (application.documents) {
        if (typeof application.documents === 'string') {
          documents = JSON.parse(application.documents);
        } else if (typeof application.documents === 'object') {
          documents = application.documents;
        }
      }
    } catch (e) {
      console.log('Could not parse documents:', e);
      documents = {};
    }

    // Note: biometric_data column doesn't exist in the current schema
    const biometricData: Record<string, unknown> = {};

    // Helper function to safely get string value
    console.log('Creating getString helper...');
    const getString = (value: unknown, fallback = 'Not provided'): string => {
      return value && typeof value === 'string' ? value : fallback;
    };

    // Transform the data to match expected format
    console.log('Starting data transformation...');
    const transformedApplication = {
      id: application.id,
      userId: application.userId,
      name: `${getString(personalInfo.firstName || application.userFirstName, 'N/A')} ${getString(personalInfo.lastName || application.userLastName, 'N/A')}`.trim(),
      email: getString(
        personalInfo.email || application.userEmail,
        'Not provided'
      ),
      phone: getString(
        personalInfo.phoneNumber || personalInfo.phone,
        'Not provided'
      ),
      type: application.applicationType,
      status:
        application.status === 'submitted'
          ? 'under-review'
          : application.status,
      submittedAt: application.submittedAt
        ? new Date(application.submittedAt).toLocaleDateString()
        : 'N/A',
      updatedAt: application.updatedAt
        ? new Date(application.updatedAt).toLocaleDateString()
        : 'N/A',
      personalInfo: {
        firstName: getString(
          personalInfo.firstName || application.userFirstName,
          'N/A'
        ),
        lastName: getString(
          personalInfo.lastName || application.userLastName,
          'N/A'
        ),
        dateOfBirth: getString(personalInfo.dateOfBirth),
        placeOfBirth: getString(personalInfo.placeOfBirth),
        gender: getString(personalInfo.gender),
        nationality: getString(personalInfo.nationality, 'Zimbabwean'),
        address: getString(personalInfo.address),
        city: getString(personalInfo.city),
        province: getString(personalInfo.province),
        postalCode: getString(personalInfo.postalCode),
        email: getString(personalInfo.email || application.userEmail),
        phoneNumber: getString(personalInfo.phoneNumber || personalInfo.phone),
        emergencyContact: getString(personalInfo.emergencyContact),
        emergencyPhone: getString(personalInfo.emergencyPhone),
      },
      documents,
      biometricData,
      staffNotes: getString(application.staff_notes, 'No notes'),
      canGenerateDigitalId: application.status === 'approved',
    };

    console.log('Returning transformed application:', transformedApplication);

    return NextResponse.json({
      success: true,
      application: transformedApplication,
    });
  } catch (error: unknown) {
    console.error('=== API ERROR ===');
    console.error('Error in staff application details API:', error);
    console.error('Application ID:', applicationId);
    console.error('Error type:', typeof error);
    console.error(
      'Stack trace:',
      error instanceof Error ? error.stack : 'No stack trace'
    );

    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred';

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch application details',
        error: errorMessage,
        debug: {
          applicationId: applicationId,
          errorType: typeof error,
          timestamp: new Date().toISOString(),
        },
      },
      { status: 500 }
    );
  }
}
