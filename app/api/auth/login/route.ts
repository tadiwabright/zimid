import { NextRequest, NextResponse } from 'next/server';
import { authenticateUser, getUserById } from '@/lib/auth';
import { sendLoginSuccessEmail, sendOTPEmail } from '@/lib/email';
import { createOTPSession } from '@/lib/otp';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Authenticate user
    const user = await authenticateUser(email, password);
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Check if account is locked
    if (
      user.accountLockedUntil &&
      new Date() < new Date(user.accountLockedUntil)
    ) {
      return NextResponse.json(
        { error: 'Account is temporarily locked. Please try again later.' },
        { status: 423 }
      );
    }

    // Check if user is verified
    if (!user.isVerified) {
      return NextResponse.json(
        {
          error:
            'Account not verified. Please check your email for verification link.',
        },
        { status: 403 }
      );
    }

    // If user is staff, generate OTP and send to verification page
    if (user.role === 'staff' || user.role === 'admin') {
      // Generate OTP
      const otp = await createOTPSession(user.id, user.email);

      // Send OTP email
      await sendOTPEmail(user.email, user.firstName, otp.code);

      return NextResponse.json({
        message: 'OTP sent to your email',
        tempToken: otp.token,
        requiresOTP: true,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        },
      });
    }

    // For citizens, send success email and return success
    await sendLoginSuccessEmail(user.email, user.firstName);

    return NextResponse.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
