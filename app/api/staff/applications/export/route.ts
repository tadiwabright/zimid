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
    if (!userRole || userRole === 'citizen') {
      return NextResponse.json(
        {
          success: false,
          message: 'Access denied - Staff permissions required',
        },
        { status: 403 }
      );
    }

    const url = new URL(request.url);
    const format = url.searchParams.get('format') || 'csv';
    const status = url.searchParams.get('status');

    // Build query based on filters
    let query = sql`
      SELECT 
        a.id,
        COALESCE(a.type, 'unknown') as "applicationType",
        COALESCE(a.status, 'pending') as "status",
        COALESCE(a.personal_info->>'firstName', 'N/A') as "firstName",
        COALESCE(a.personal_info->>'lastName', 'N/A') as "lastName", 
        COALESCE(a.personal_info->>'email', 'N/A') as "email",
        COALESCE(a.personal_info->>'phoneNumber', 'N/A') as "phone",
        a.submitted_at as "submittedAt",
        a.updated_at as "updatedAt"
      FROM applications a
      WHERE a.submitted_at IS NOT NULL
    `;

    if (status && status !== 'all') {
      query = sql`
        SELECT 
          a.id,
          COALESCE(a.type, 'unknown') as "applicationType",
          COALESCE(a.status, 'pending') as "status",
          COALESCE(a.personal_info->>'firstName', 'N/A') as "firstName",
          COALESCE(a.personal_info->>'lastName', 'N/A') as "lastName", 
          COALESCE(a.personal_info->>'email', 'N/A') as "email",
          COALESCE(a.personal_info->>'phoneNumber', 'N/A') as "phone",
          a.submitted_at as "submittedAt",
          a.updated_at as "updatedAt"
        FROM applications a
        WHERE a.submitted_at IS NOT NULL AND a.status = ${status}
      `;
    }

    query = sql`${query} ORDER BY a.submitted_at DESC`;

    const applications = await query;

    if (format === 'csv') {
      // Generate CSV content
      const headers = [
        'Application ID',
        'First Name',
        'Last Name',
        'Email',
        'Phone',
        'Type',
        'Status',
        'Submitted Date',
        'Last Updated',
      ];

      const csvRows = [
        headers.join(','),
        ...applications.map((app: Record<string, string | number | Date>) =>
          [
            app.id,
            app.firstName || 'N/A',
            app.lastName || 'N/A',
            app.email || 'N/A',
            app.phone || 'N/A',
            app.applicationType,
            app.status,
            new Date(app.submittedAt).toLocaleDateString(),
            new Date(app.updatedAt).toLocaleDateString(),
          ]
            .map((field) => `"${field}"`)
            .join(',')
        ),
      ];

      const csvContent = csvRows.join('\n');
      const timestamp = new Date().toISOString().split('T')[0];

      return new Response(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="applications-report-${timestamp}.csv"`,
        },
      });
    } else {
      // Return JSON format for other uses
      return NextResponse.json({
        success: true,
        applications,
        count: applications.length,
        generatedAt: new Date().toISOString(),
      });
    }
  } catch (error: unknown) {
    console.error('Export error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to export applications',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
