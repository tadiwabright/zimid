import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { neon } from '@neondatabase/serverless';
import QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';

const sql = neon(process.env.DATABASE_URL!);

interface QRCodeData {
  userId: string;
  digitalIdId: string;
  timestamp: number;
  expiresAt: number;
  signature: string;
}

export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const userId = session.user.id;

    // Get user's digital ID
    const digitalIdResults = await sql`
      SELECT 
        d.id as digital_id_id,
        d.id_number,
        u.id as user_id,
        u.first_name,
        u.last_name,
        u.email
      FROM digital_ids d
      JOIN users u ON d.user_id = u.id
      WHERE d.user_id = ${userId} AND d.status = 'active'
      ORDER BY d.created_at DESC
      LIMIT 1
    `;

    if (digitalIdResults.length === 0) {
      return NextResponse.json(
        { error: 'No active digital ID found' },
        { status: 404 }
      );
    }

    const digitalId = digitalIdResults[0];

    // Generate QR code data with expiration (5 minutes)
    const now = Date.now();
    const expiresAt = now + 5 * 60 * 1000; // 5 minutes
    const qrCodeId = uuidv4();

    const qrData: QRCodeData = {
      userId: digitalId.user_id,
      digitalIdId: digitalId.digital_id_id,
      timestamp: now,
      expiresAt,
      signature: `ZW-${qrCodeId.slice(0, 8)}`,
    };

    // Try to store QR code session in database if table exists
    try {
      await sql`
        INSERT INTO qr_code_sessions (
          id, user_id, digital_id_id, expires_at, is_used, created_at
        ) VALUES (
          ${qrCodeId},
          ${digitalId.user_id},
          ${digitalId.digital_id_id},
          ${new Date(expiresAt)},
          false,
          NOW()
        )
      `;
    } catch {
      // Fallback: try simpler table structure
      try {
        await sql`
          INSERT INTO qr_code_sessions (
            id, user_id, digital_id_id, expires_at, created_at
          ) VALUES (
            ${qrCodeId},
            ${digitalId.user_id},
            ${digitalId.digital_id_id},
            ${new Date(expiresAt)},
            NOW()
          )
        `;
      } catch {
        console.log(
          'QR sessions table not available, QR will work without session tracking'
        );
      }
    }

    // Generate QR code
    const qrCodeDataUrl = await QRCode.toDataURL(JSON.stringify(qrData), {
      errorCorrectionLevel: 'H',
      width: 300,
      margin: 2,
      color: {
        dark: '#0F4A35', // Zimbabwe green
        light: '#ffffff',
      },
    });

    return NextResponse.json({
      qrCode: qrCodeDataUrl,
      expiresAt,
      sessionId: qrCodeId,
      digitalId: {
        id: digitalId.digital_id_id,
        idNumber: digitalId.id_number,
        fullName: `${digitalId.first_name} ${digitalId.last_name}`,
      },
    });
  } catch (error) {
    console.error('QR code generation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
