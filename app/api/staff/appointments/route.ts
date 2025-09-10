import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';
import { sql } from '@/lib/database';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');
  const all = searchParams.get('all');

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

    let result;

    if (all === 'true') {
      // Fetch all appointments (with reasonable limit)
      console.log('Fetching all appointments');

      result = await sql`
        SELECT 
          ap.id,
          ap.user_id as "userId",
          ap.application_id as "applicationId",
          'User' as "fullName",
          COALESCE(ap.type, 'general') as "type",
          COALESCE(ap.appointment_time::text, '00:00') as "time",
          COALESCE(ap.status, 'pending') as "status",
          ap.appointment_date as "date",
          'N/A' as "phone",
          'N/A' as "email"
        FROM appointments ap
        ORDER BY ap.appointment_date DESC, ap.appointment_time ASC
        LIMIT 100
      `;

      console.log(`Fetched ${result.length} total appointments`);
    } else {
      // Fetch for specific date
      const targetDate = date || new Date().toISOString().split('T')[0];

      // Validate date format if provided
      if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return NextResponse.json(
          { success: false, message: 'Invalid date format. Use YYYY-MM-DD' },
          { status: 400 }
        );
      }

      console.log('Fetching appointments for date:', targetDate);

      result = await sql`
        SELECT 
          ap.id,
          ap.user_id as "userId",
          ap.application_id as "applicationId",
          'User' as "fullName",
          COALESCE(ap.type, 'general') as "type",
          COALESCE(ap.appointment_time::text, '00:00') as "time",
          COALESCE(ap.status, 'pending') as "status",
          ap.appointment_date as "date",
          'N/A' as "phone",
          'N/A' as "email"
        FROM appointments ap
        WHERE ap.appointment_date = ${targetDate}
        ORDER BY ap.appointment_time ASC, ap.id ASC
        LIMIT 50
      `;

      console.log(`Fetched ${result.length} appointments for ${targetDate}`);
    }

    // Transform the data to match expected format
    const transformedAppointments = result.map((apt) => ({
      id: apt.id,
      user_id: apt.userId,
      application_id: apt.applicationId,
      user_name: apt.fullName,
      user_phone: apt.phone,
      user_email: apt.email,
      appointment_date: apt.date,
      appointment_time: apt.time,
      purpose: apt.type,
      status: apt.status,
    }));

    return NextResponse.json({
      success: true,
      appointments: transformedAppointments,
      count: transformedAppointments.length,
    });
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : undefined;

    console.error('Failed to fetch appointments:', {
      message: errorMessage,
      stack: errorStack,
      requestedDate: date,
    });

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch appointments',
        error:
          process.env.NODE_ENV === 'development' ? errorMessage : undefined,
      },
      { status: 500 }
    );
  }
}
