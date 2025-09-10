import { type NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { sql } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { userId, type, title, message, applicationId } =
      await request.json();

    // Store notification in database
    const notificationId = crypto.randomUUID();

    await sql`
      INSERT INTO notifications (
        id, user_id, type, title, message, application_id, 
        is_read, created_at
      ) VALUES (
        ${notificationId},
        ${userId},
        ${type},
        ${title},
        ${message},
        ${applicationId || null},
        false,
        NOW()
      )
    `;

    return NextResponse.json({
      message: 'Notification sent successfully',
      notificationId,
    });
  } catch (error) {
    console.error('Notification error:', error);
    return NextResponse.json(
      { error: 'Failed to send notification' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const notifications = await sql`
      SELECT id, type, title, message, application_id, is_read, created_at
      FROM notifications
      WHERE user_id = ${payload.userId}
      ORDER BY created_at DESC
      LIMIT 50
    `;

    return NextResponse.json({ notifications });
  } catch (error) {
    console.error('Notifications fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
