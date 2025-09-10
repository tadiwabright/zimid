import { neon } from '@neondatabase/serverless';
import { v4 as uuidv4 } from 'uuid';

const sql = neon(process.env.DATABASE_URL!);

export interface OTPSession {
  id: string;
  userId: string;
  email: string;
  code: string;
  token: string;
  expiresAt: Date;
  used: boolean;
}

export async function createOTPSession(
  userId: string,
  email: string
): Promise<OTPSession> {
  const code = generateOTP();
  const token = uuidv4();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  try {
    await sql`
      INSERT INTO otp_sessions (id, user_id, email, code, token, expires_at, used)
      VALUES (${uuidv4()}, ${userId}, ${email}, ${code}, ${token}, ${expiresAt.toISOString()}, false)
    `;

    return {
      id: uuidv4(),
      userId,
      email,
      code,
      token,
      expiresAt,
      used: false,
    };
  } catch (error) {
    console.error('Error creating OTP session:', error);
    throw new Error('Failed to create OTP session');
  }
}

export async function verifyOTP(
  token: string,
  code: string
): Promise<{ success: boolean; userId?: string; error?: string }> {
  try {
    const result = await sql`
      SELECT * FROM otp_sessions 
      WHERE token = ${token} AND code = ${code} AND used = false AND expires_at > NOW()
      ORDER BY created_at DESC 
      LIMIT 1
    `;

    if (result.length === 0) {
      return { success: false, error: 'Invalid or expired OTP' };
    }

    const otpSession = result[0];

    // Mark OTP as used
    await sql`
      UPDATE otp_sessions 
      SET used = true, used_at = NOW() 
      WHERE id = ${otpSession.id}
    `;

    return { success: true, userId: otpSession.user_id };
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return { success: false, error: 'Failed to verify OTP' };
  }
}

export async function cleanupExpiredOTP(): Promise<void> {
  try {
    await sql`
      DELETE FROM otp_sessions 
      WHERE expires_at < NOW() OR used = true
    `;
    console.log('Expired OTP sessions cleaned up');
  } catch (error) {
    console.error('Error cleaning up expired OTP:', error);
  }
}

function generateOTP(): string {
  // Generate a 6-digit OTP
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Clean up expired OTP sessions every hour
setInterval(cleanupExpiredOTP, 60 * 60 * 1000);
