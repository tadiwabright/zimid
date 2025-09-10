import { NextResponse } from 'next/server';
import { query } from '@/lib/database';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    // Get appointment details
    const appointmentResult = await query(
      `SELECT 
        ap.id,
        ap.date,
        ap.time_slot as "time",
        a.personal_info->>'firstName' as "firstName",
        a.personal_info->>'lastName' as "lastName",
        u.email,
        u.phone
       FROM appointments ap
       JOIN applications a ON ap.application_id = a.id
       JOIN users u ON ap.user_id = u.id
       WHERE ap.id = $1`,
      [id]
    );

    if (appointmentResult.rowCount === 0) {
      return NextResponse.json(
        { success: false, message: 'Appointment not found' },
        { status: 404 }
      );
    }

    const appointment = appointmentResult.rows[0];
    const formattedTime = formatTime(appointment.time);

    // In a real implementation, you would send actual emails/SMS here
    console.log('Would send reminder to:', {
      email: appointment.email,
      phone: appointment.phone,
      message: `Reminder: Your appointment is scheduled for ${appointment.date} at ${formattedTime}`,
    });

    return NextResponse.json({
      success: true,
      message: 'Reminder sent successfully',
    });
  } catch (error: any) {
    console.error('Failed to send reminder:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to send reminder',
        error:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

function formatTime(timeString: string): string {
  const [hours, minutes] = timeString.split(':');
  const hourNum = parseInt(hours, 10);
  const period = hourNum >= 12 ? 'PM' : 'AM';
  const displayHour = hourNum > 12 ? hourNum - 12 : hourNum;
  return `${displayHour}:${minutes.padStart(2, '0')} ${period}`;
}
