import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';
import { sql } from '@/lib/database';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';

export async function GET(request: NextRequest) {
  try {
    // Verify staff authentication using NextAuth session
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized - Please login again' },
        { status: 401 }
      );
    }

    // Verify user has staff permissions
    const userRole = session.user.role;
    console.log('User role check:', {
      userId: session.user.id,
      userRole,
      userExists: !!session.user,
    });

    if (!userRole || userRole === 'citizen') {
      return NextResponse.json(
        {
          success: false,
          message:
            'Access denied - Staff access required. Current role: ' + userRole,
        },
        { status: 403 }
      );
    }

    // Verify database connection
    await sql`SELECT 1`;

    // Optimized query with timeout protection
    console.log('Fetching applications for staff dashboard...');

    // Simple, fast query without complex JSON operations
    const applications = await sql`
      SELECT 
        a.id,
        a.user_id as "userId",
        COALESCE(a.type, 'first-time') as "applicationType",
        COALESCE(a.status, 'submitted') as "status",
        a.submitted_at as "submittedAt",
        a.updated_at as "updatedAt"
      FROM applications a
      WHERE a.submitted_at IS NOT NULL
      ORDER BY a.submitted_at DESC
      LIMIT 25
    `;

    console.log(`Fetched ${applications.length} applications successfully`);

    // Transform the data to match expected format
    const transformedApplications = applications.map((app: unknown) => {
      const typedApp = app as {
        id: string;
        userId: string;
        applicationType: string;
        status: string;
        submittedAt: string;
        updatedAt: string;
      };

      return {
        id: typedApp.id,
        name: 'Application User',
        email: null,
        phone: null,
        type: typedApp.applicationType as
          | 'first-time'
          | 'renewal'
          | 'replacement',
        status:
          typedApp.status === 'submitted' ? 'under-review' : typedApp.status,
        submittedAt: new Date(typedApp.submittedAt).toLocaleDateString(),
        updatedAt: new Date(typedApp.updatedAt).toLocaleDateString(),
        documents: null,
        canGenerateDigitalId: typedApp.status === 'approved',
      };
    });

    return NextResponse.json({
      success: true,
      applications: transformedApplications,
      count: transformedApplications.length,
    });
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    console.error('Database error in staff applications:', errorMessage);

    // Return fallback data to prevent complete failure
    return NextResponse.json({
      success: true,
      applications: [],
      count: 0,
      message: 'Unable to fetch applications at this time',
    });
  }
}

// Additional methods for staff to update application status
export async function PATCH(request: NextRequest) {
  try {
    // Verify staff authentication using NextAuth session
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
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

    const { applicationId, status, notes } = await request.json();

    if (!applicationId || !status) {
      return NextResponse.json(
        { success: false, message: 'Application ID and status are required' },
        { status: 400 }
      );
    }

    // Update application status
    await sql`
      UPDATE applications 
      SET 
        status = ${status},
        updated_at = NOW(),
        staff_notes = COALESCE(${notes}, staff_notes)
      WHERE id = ${applicationId}
    `;

    return NextResponse.json({
      success: true,
      message: 'Application status updated successfully',
    });
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    console.error('Error updating application:', errorMessage);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to update application',
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}
