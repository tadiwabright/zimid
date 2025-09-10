// app/api/staff/verify-otp/route.ts
import { NextResponse } from 'next/server';
import { sql } from '@/lib/database';
import { generateToken } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { tempToken, otp } = await request.json();

    if (!tempToken || !otp) {
      return NextResponse.json(
        { error: 'Temporary token and OTP are required' },
        { status: 400 }
      );
    }

    // Verify OTP
    const [otpSession] = await sql`
      SELECT 
        os.id,
        os.user_id,
        os.otp,
        os.expires_at,
        u.email,
        u.first_name,
        u.last_name,
        u.role
      FROM otp_sessions os
      INNER JOIN users u ON os.user_id = u.id
      WHERE os.id = ${tempToken} 
        AND os.otp = ${otp}
        AND os.expires_at > NOW()
        AND u.role IN ('staff', 'admin', 'manager', 'officer')
    `;

    if (!otpSession) {
      return NextResponse.json(
        { error: 'Invalid or expired OTP' },
        { status: 401 }
      );
    }

    // Delete used OTP session
    await sql`
      DELETE FROM otp_sessions 
      WHERE id = ${tempToken}
    `;

    // Generate JWT token
    const authToken = generateToken(otpSession.user_id);

    return NextResponse.json({
      message: 'Login successful',
      token: authToken,
      user: {
        id: otpSession.user_id,
        email: otpSession.email,
        firstName: otpSession.first_name,
        lastName: otpSession.last_name,
        role: otpSession.role,
      },
    });
  } catch (error) {
    console.error('OTP verification error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
