import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/database';
import { signIn } from 'next-auth/react';

export async function POST(request: NextRequest) {
  try {
    const { email, otp, role } = await request.json();

    if (!email || !otp || !role) {
      return NextResponse.json(
        { success: false, message: 'Email, OTP, and role are required' },
        { status: 400 }
      );
    }

    // Verify user exists
    const [user] = await sql`
      SELECT id, email, first_name, last_name, role 
      FROM users 
      WHERE email = ${email} AND role IN ('staff', 'admin')
    `;

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    // Verify OTP
    const [otpRecord] = await sql`
      SELECT code, expires_at, used
      FROM otp_codes 
      WHERE user_id = ${user.id} 
      ORDER BY created_at DESC 
      LIMIT 1
    `;

    if (!otpRecord) {
      return NextResponse.json(
        { success: false, message: 'No OTP found. Please request a new one.' },
        { status: 400 }
      );
    }

    if (otpRecord.used) {
      return NextResponse.json(
        { success: false, message: 'OTP has already been used' },
        { status: 400 }
      );
    }

    if (new Date() > new Date(otpRecord.expires_at)) {
      return NextResponse.json(
        {
          success: false,
          message: 'OTP has expired. Please request a new one.',
        },
        { status: 400 }
      );
    }

    if (otpRecord.code !== otp) {
      return NextResponse.json(
        { success: false, message: 'Invalid OTP code' },
        { status: 400 }
      );
    }

    // Mark OTP as used
    await sql`
      UPDATE otp_codes 
      SET used = true 
      WHERE user_id = ${user.id}
    `;

    return NextResponse.json({
      success: true,
      message: 'OTP verified successfully',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
