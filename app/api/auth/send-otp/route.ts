import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/database';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

// Generate 6-digit OTP
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request: NextRequest) {
  try {
    const { email, role } = await request.json();

    if (!email || !role) {
      return NextResponse.json(
        { success: false, message: 'Email and role are required' },
        { status: 400 }
      );
    }

    // Verify user exists and has correct role
    const [user] = await sql`
      SELECT id, email, first_name, last_name, role 
      FROM users 
      WHERE email = ${email} AND role IN ('staff', 'admin')
    `;

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found or invalid role' },
        { status: 404 }
      );
    }

    // Generate OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store OTP in database
    await sql`
      INSERT INTO otp_codes (user_id, code, expires_at, created_at)
      VALUES (${user.id}, ${otp}, ${expiresAt}, NOW())
      ON CONFLICT (user_id) 
      DO UPDATE SET 
        code = EXCLUDED.code,
        expires_at = EXCLUDED.expires_at,
        created_at = EXCLUDED.created_at,
        used = false
    `;

    // Send OTP via email
    try {
      await resend.emails.send({
        from:
          process.env.EMAIL_FROM || 'Zimbabwe eID <no-reply@eidportal.gov.zw>',
        to: [email],
        subject: 'Zimbabwe eID Portal - Staff Login Verification Code',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #1a365d;">Zimbabwe eID Portal</h2>
            <h3>Staff Login Verification</h3>
            <p>Hello ${user.first_name} ${user.last_name},</p>
            <p>Your verification code for staff portal access is:</p>
            <div style="background: #f7fafc; padding: 20px; text-align: center; margin: 20px 0;">
              <h1 style="color: #2d3748; font-size: 32px; letter-spacing: 8px; margin: 0;">${otp}</h1>
            </div>
            <p>This code will expire in 10 minutes.</p>
            <p>If you didn't request this code, please contact your system administrator.</p>
            <hr style="margin: 30px 0;">
            <p style="color: #718096; font-size: 12px;">
              This is an automated message from the Zimbabwe National eID Portal.
            </p>
          </div>
        `,
      });

      return NextResponse.json({
        success: true,
        message: 'OTP sent successfully to your email',
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      return NextResponse.json(
        { success: false, message: 'Failed to send OTP email' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Send OTP error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
