import { NextResponse } from 'next/server';
import { query } from '@/lib/database';
import { verifyToken, getUserById } from '@/lib/auth';

interface RescheduleRequest {
  date: string;
  time: string;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Verify staff authentication
    const token = request.headers.get('authorization')?.split(' ')[1];
    const tokenPayload = token ? verifyToken(token) : null;
    const user = tokenPayload ? await getUserById(tokenPayload.userId) : null;

    if (!user || user.role !== 'staff') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { date, time }: RescheduleRequest = await request.json();

    // Validate inputs
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { success: false, message: 'Invalid date format. Use YYYY-MM-DD' },
        { status: 400 }
      );
    }

    if (!/^\d{2}:\d{2}$/.test(time)) {
      return NextResponse.json(
        { success: false, message: 'Invalid time format. Use HH:MM' },
        { status: 400 }
      );
    }

    // Verify appointment exists
    const existingAppointment = await query(
      `SELECT * FROM appointments WHERE id = $1`,
      [id]
    );

    if (existingAppointment.rowCount === 0) {
      return NextResponse.json(
        { success: false, message: 'Appointment not found' },
        { status: 404 }
      );
    }

    // Check new slot availability
    const isAvailable = await checkAppointmentAvailability(date, time, id);
    if (!isAvailable) {
      return NextResponse.json(
        { success: false, message: 'Time slot already booked' },
        { status: 409 }
      );
    }

    // Update appointment
    const result = await query(
      `UPDATE appointments 
       SET date = $1, time_slot = $2, updated_at = NOW(), status = 'confirmed'
       WHERE id = $3 
       RETURNING *`,
      [date, time, id]
    );

    return NextResponse.json({
      success: true,
      appointment: formatAppointment(result.rows[0]),
      message: 'Appointment rescheduled successfully',
    });
  } catch (error: any) {
    console.error('Failed to reschedule appointment:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to reschedule appointment',
        error:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

async function checkAppointmentAvailability(
  date: string,
  time: string,
  excludeId?: string
): Promise<boolean> {
  const queryText = excludeId
    ? `SELECT id FROM appointments WHERE date = $1 AND time_slot = $2 AND id != $3`
    : `SELECT id FROM appointments WHERE date = $1 AND time_slot = $2`;

  const params = excludeId ? [date, time, excludeId] : [date, time];

  const result = await query(queryText, params);
  return result.rowCount === 0;
}

function formatAppointment(dbAppointment: any) {
  return {
    id: dbAppointment.id,
    time: formatTime(dbAppointment.time_slot),
    date: dbAppointment.date,
    type: dbAppointment.type,
    status: capitalizeFirstLetter(dbAppointment.status),
  };
}

function formatTime(timeString: string): string {
  const [hours, minutes] = timeString.split(':');
  const hourNum = parseInt(hours, 10);
  const period = hourNum >= 12 ? 'PM' : 'AM';
  const displayHour = hourNum > 12 ? hourNum - 12 : hourNum;
  return `${displayHour}:${minutes.padStart(2, '0')} ${period}`;
}

function capitalizeFirstLetter(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}
