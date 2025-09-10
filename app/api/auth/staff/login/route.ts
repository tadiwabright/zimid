import { NextResponse } from 'next/server';
import { sql } from '@/lib/database';
import { verifyPassword, generateToken } from '@/lib/auth';
import { sendOTPEmail } from '@/lib/email';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Get staff user
    const [user] = await sql`
      SELECT 
        id, 
        email, 
        password_hash, 
        first_name, 
        last_name, 
        role, 
        is_verified,
        failed_login_attempts,
        account_locked_until
      FROM users 
      WHERE email = ${email} AND role IN ('staff', 'admin', 'manager', 'officer')
    `;

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Check if account is locked
    if (user.account_locked_until && new Date() < user.account_locked_until) {
      return NextResponse.json(
        {
          error: 'Account is temporarily locked. Please try again later.',
        },
        { status: 423 }
      );
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password_hash);
    if (!isValidPassword) {
      // Increment failed login attempts
      const newAttempts = (user.failed_login_attempts || 0) + 1;
      let lockUntil = null;

      if (newAttempts >= 5) {
        // Lock account for 30 minutes after 5 failed attempts
        lockUntil = new Date(Date.now() + 30 * 60 * 1000);
      }

      await sql`
        UPDATE users 
        SET failed_login_attempts = ${newAttempts}, 
            account_locked_until = ${lockUntil},
            updated_at = NOW()
        WHERE id = ${user.id}
      `;

      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Reset failed login attempts on successful password verification
    await sql`
      UPDATE users 
      SET failed_login_attempts = 0, 
          account_locked_until = NULL,
          updated_at = NOW()
      WHERE id = ${user.id}
    `;

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const tempToken = uuidv4();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store OTP session
    await sql`
      INSERT INTO otp_sessions (
        id, user_id, otp, expires_at, created_at
      ) VALUES (
        ${tempToken},
        ${user.id},
        ${otp},
        ${otpExpiresAt},
        NOW()
      )
    `;

    // Send OTP email
    try {
      await sendOTPEmail(user.email, user.first_name, otp);
    } catch (emailError) {
      console.error('Failed to send OTP email:', emailError);
      return NextResponse.json(
        { error: 'Failed to send OTP. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'OTP sent to your email',
      tempToken,
      expiresAt: otpExpiresAt,
    });
  } catch (error) {
    console.error('Staff login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
