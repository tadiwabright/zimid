import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized - Please login again' },
        { status: 401 }
      );
    }

    // Verify user has citizen permissions
    if (session.user.role !== 'citizen') {
      return NextResponse.json(
        {
          success: false,
          message: 'Access denied - Citizen access required',
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      officeId,
      appointmentType,
      appointmentDate,
      appointmentTime,
      notes,
    } = body;

    // Validate required fields
    if (!officeId || !appointmentType || !appointmentDate || !appointmentTime) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Missing required fields: officeId, appointmentType, appointmentDate, appointmentTime',
        },
        { status: 400 }
      );
    }

    // Validate appointment type
    const validTypes = ['biometric', 'collection', 'verification'];
    if (!validTypes.includes(appointmentType)) {
      return NextResponse.json(
        {
          success: false,
          message: `Invalid appointment type. Must be one of: ${validTypes.join(', ')}`,
        },
        { status: 400 }
      );
    }

    // Validate date format and ensure it's in the future
    const selectedDate = new Date(appointmentDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(selectedDate.getTime()) || selectedDate <= today) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Invalid date. Appointment must be scheduled for a future date.',
        },
        { status: 400 }
      );
    }

    // Check if the time slot is still available
    const existingAppointments = await sql`
      SELECT COUNT(*) as count
      FROM appointments 
      WHERE office_id = ${officeId} 
        AND appointment_date = ${appointmentDate}
        AND appointment_time = ${appointmentTime}
        AND status NOT IN ('cancelled')
    `;

    const slotCapacity = 10; // Maximum appointments per time slot
    if (existingAppointments[0].count >= slotCapacity) {
      return NextResponse.json(
        {
          success: false,
          message:
            'This time slot is fully booked. Please select a different time.',
        },
        { status: 409 }
      );
    }

    // Check if user already has an appointment for the same date and type
    const userExistingAppointment = await sql`
      SELECT id FROM appointments 
      WHERE user_id = ${session.user.id}
        AND appointment_date = ${appointmentDate}
        AND type = ${appointmentType}
        AND status NOT IN ('cancelled', 'completed')
    `;

    if (userExistingAppointment.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            'You already have an appointment for this service on this date.',
        },
        { status: 409 }
      );
    }

    // Create the appointment
    const result = await sql`
      INSERT INTO appointments (
        id,
        user_id,
        office_id,
        type,
        appointment_date,
        appointment_time,
        status,
        created_at,
        updated_at
      ) VALUES (
        gen_random_uuid(),
        ${session.user.id},
        ${officeId},
        ${appointmentType},
        ${appointmentDate},
        ${appointmentTime},
        'confirmed',
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
      )
      RETURNING id, appointment_date, appointment_time, type, status
    `;

    const appointment = result[0];

    // Get office details for response
    const officeDetails = await sql`
      SELECT name, address, phone 
      FROM offices 
      WHERE id = ${officeId}
    `;

    console.log(
      `New appointment created: ${appointment.id} for user ${session.user.id}`
    );

    return NextResponse.json({
      success: true,
      message: 'Appointment booked successfully',
      appointment: {
        id: appointment.id,
        appointmentDate: appointment.appointment_date,
        appointmentTime: appointment.appointment_time,
        type: appointment.type,
        status: appointment.status,
        office: officeDetails[0] || {
          name: 'Unknown Office',
          address: '',
          phone: '',
        },
      },
    });
  } catch (error: any) {
    console.error('Failed to book appointment:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to book appointment',
        error:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized - Please login again' },
        { status: 401 }
      );
    }

    // Get user's appointments
    const appointments = await sql`
      SELECT 
        a.id,
        a.appointment_date,
        a.appointment_time,
        a.type,
        a.status,
        a.created_at,
        o.name as office_name,
        o.address as office_address,
        o.phone as office_phone
      FROM appointments a
      LEFT JOIN offices o ON a.office_id = o.id
      WHERE a.user_id = ${session.user.id}
      ORDER BY a.appointment_date DESC, a.appointment_time DESC
      LIMIT 50
    `;

    const transformedAppointments = appointments.map((apt: any) => ({
      id: apt.id,
      appointmentDate: apt.appointment_date,
      appointmentTime: apt.appointment_time,
      type: apt.type,
      status: apt.status,
      createdAt: apt.created_at,
      office: {
        name: apt.office_name || 'Unknown Office',
        address: apt.office_address || '',
        phone: apt.office_phone || '',
      },
    }));

    return NextResponse.json({
      success: true,
      appointments: transformedAppointments,
      count: transformedAppointments.length,
    });
  } catch (error: any) {
    console.error('Failed to fetch appointments:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch appointments',
        error:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
