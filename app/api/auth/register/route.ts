import { type NextRequest, NextResponse } from 'next/server';
import { createUser, generateToken } from '@/lib/auth';
import { sql } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 Registration endpoint called');
    const { email, password, firstName, lastName, phoneNumber } =
      await request.json();

    console.log('📋 Received data:', {
      email,
      firstName,
      lastName,
      phoneNumber: !!phoneNumber,
    });

    // Validate input
    if (!email || !password || !firstName || !lastName || !phoneNumber) {
      console.log('❌ Validation failed: missing fields');
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    console.log('🔍 Checking for existing user...');

    try {
      // Check if user already exists
      const [existingUser] = await sql`
        SELECT id FROM users WHERE email = ${email}
      `;

      if (existingUser) {
        console.log('❌ User already exists');
        return NextResponse.json(
          { error: 'User with this email already exists' },
          { status: 409 }
        );
      }
    } catch (dbError) {
      console.error('❌ Database check error:', dbError);

      // If users table doesn't exist, return a specific error
      if (
        dbError instanceof Error &&
        dbError.message.includes('relation "users" does not exist')
      ) {
        return NextResponse.json(
          { error: 'Database not initialized. Please contact administrator.' },
          { status: 503 }
        );
      }

      return NextResponse.json(
        { error: 'Database connection error. Please try again later.' },
        { status: 503 }
      );
    }

    console.log('👤 Creating user...');

    // Create user
    const user = await createUser({
      email,
      password,
      firstName,
      lastName,
      phone: phoneNumber,
    });

    console.log('✅ User created successfully:', user.id);

    // Generate JWT token
    const token = generateToken(user.id);

    // Set HTTP-only cookie
    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: `${user.firstName} ${user.lastName}`,
        role: user.role,
      },
    });

    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    console.error('❌ Registration error:', error);

    // Provide specific error messages based on error type
    if (error instanceof Error) {
      if (error.message.includes('Email already exists')) {
        return NextResponse.json(
          { error: 'An account with this email already exists' },
          { status: 409 }
        );
      }

      if (
        error.message.includes('database') ||
        error.message.includes('connection')
      ) {
        return NextResponse.json(
          { error: 'Database connection error. Please try again later.' },
          { status: 503 }
        );
      }

      return NextResponse.json(
        { error: `Registration failed: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
