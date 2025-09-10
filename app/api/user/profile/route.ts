// app/api/user/profile/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/nextauth';
import { sql } from '@/lib/database';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userResult = await sql`
      SELECT 
        id, 
        email, 
        first_name as "firstName", 
        last_name as "lastName", 
        phone,
        address,
        date_of_birth as "dateOfBirth",
        nationality,
        id_number as "idNumber",
        notifications_enabled as "notificationsEnabled",
        two_factor_enabled as "twoFactorEnabled"
      FROM users 
      WHERE id = ${session.user.id}
    `;

    // Neon returns an array directly, not an object with .rows property
    if (userResult.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(userResult[0]);
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      firstName,
      lastName,
      phone,
      address,
      dateOfBirth,
      nationality,
      idNumber,
    } = body;

    await sql`
      UPDATE users 
      SET 
        first_name = ${firstName},
        last_name = ${lastName},
        phone = ${phone},
        address = ${address},
        date_of_birth = ${dateOfBirth},
        nationality = ${nationality},
        id_number = ${idNumber},
        updated_at = NOW()
      WHERE id = ${session.user.id}
    `;

    return NextResponse.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
