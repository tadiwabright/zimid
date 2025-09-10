import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/nextauth';
import { sql } from '@/lib/database';

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Get current user data first to preserve existing values
    const [currentUser] = await sql`
      SELECT notifications_enabled, sms_notifications, status_updates 
      FROM users WHERE id = ${session.user.id}
    `;

    // Update all fields in a single query
    await sql`
      UPDATE users 
      SET 
        notifications_enabled = ${body.emailNotifications ?? currentUser.notifications_enabled},
        sms_notifications = ${body.smsNotifications ?? currentUser.sms_notifications},
        status_updates = ${body.statusUpdates ?? currentUser.status_updates},
        updated_at = NOW()
      WHERE id = ${session.user.id}
    `;

    return NextResponse.json({
      message: 'Notification preferences updated successfully',
    });
  } catch (error) {
    console.error('Error updating notification preferences:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
