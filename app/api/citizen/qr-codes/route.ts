import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { neon } from '@neondatabase/serverless';
import QRCode from 'qrcode';

const sql = neon(process.env.DATABASE_URL!);

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 POST /api/citizen/qr-codes - Request received');

    const session = await getServerSession(authOptions);
    console.log('Session info:', {
      hasSession: !!session,
      userId: session?.user?.id,
      userRole: session?.user?.role,
    });

    if (!session?.user?.id) {
      console.log('❌ No session or user ID');
      return NextResponse.json(
        { message: 'Authentication required' },
        { status: 401 }
      );
    }

    // Only citizens can generate QR codes for themselves
    if (session.user.role !== 'citizen') {
      console.log('❌ User is not a citizen:', session.user.role);
      return NextResponse.json(
        { message: 'Only citizens can generate QR codes' },
        { status: 403 }
      );
    }

    const { purpose, expiryMinutes = 15 } = await request.json();

    if (!purpose) {
      return NextResponse.json(
        { message: 'Purpose is required' },
        { status: 400 }
      );
    }

    // Get user details and their digital ID from database
    const userResult = await sql`
      SELECT u.id, u.email, u.first_name, u.last_name, u.phone,
             d.id as digital_id_id, d.id_number, d.status
      FROM users u
      LEFT JOIN digital_ids d ON u.id = d.user_id
      WHERE u.id = ${session.user.id}
    `;

    if (userResult.length === 0) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    const user = userResult[0];

    if (!user.digital_id_id) {
      return NextResponse.json(
        {
          message:
            'Digital ID not found. Please complete your digital ID application first.',
        },
        { status: 400 }
      );
    }

    // Calculate expiry time
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + expiryMinutes);

    // Generate unique QR code ID (UUID)
    const qrId = crypto.randomUUID();

    // Create QR data object - compatible with staff scanner
    const qrData = {
      type: 'citizen_digital_id',
      userId: user.id,
      digitalIdId: user.digital_id_id,
      purpose: purpose,
      generatedBy: user.id,
      timestamp: Date.now(),
      expiresAt: expiresAt.getTime(),
      signature: `citizen-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      // Additional data for display
      idNumber: user.id_number,
      fullName: `${user.first_name} ${user.last_name}`,
      email: user.email,
      phone: user.phone,
    };

    // Generate QR code image
    const qrCodeDataURL = await QRCode.toDataURL(JSON.stringify(qrData), {
      errorCorrectionLevel: 'M',
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      width: 256,
    });

    // Store QR code in database
    const insertResult = await sql`
      INSERT INTO qr_code_sessions 
      (id, user_id, digital_id_id, purpose, qr_data, expires_at, used, created_at)
      VALUES (${qrId}, ${user.id}, ${user.digital_id_id}, ${purpose}, ${JSON.stringify(qrData)}, ${expiresAt}, false, NOW())
      RETURNING id, purpose, qr_data, expires_at, created_at
    `;

    const qrCode = insertResult[0];

    return NextResponse.json({
      success: true,
      message: 'QR code generated successfully',
      qrCode: {
        id: qrCode.id,
        purpose: qrCode.purpose,
        qrData: qrCode.qr_data,
        qrCodeUrl: qrCodeDataURL,
        expiresAt: qrCode.expires_at,
        isActive: true,
        createdAt: qrCode.created_at,
      },
    });
  } catch (error) {
    console.error('Error generating QR code:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace',
      timestamp: new Date().toISOString(),
    });
    return NextResponse.json(
      {
        message: 'Internal server error',
        error:
          process.env.NODE_ENV === 'development'
            ? error instanceof Error
              ? error.message
              : 'Unknown error'
            : undefined,
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: 'Authentication required' },
        { status: 401 }
      );
    }

    // Only citizens can view their own QR codes
    if (session.user.role !== 'citizen') {
      return NextResponse.json(
        { message: 'Only citizens can view QR codes' },
        { status: 403 }
      );
    }

    // Fetch user's QR codes from qr_code_sessions table
    const result = await sql`
      SELECT 
        id, 
        purpose, 
        qr_data, 
        expires_at, 
        used,
        created_at,
        used_at
      FROM qr_code_sessions 
      WHERE user_id = ${session.user.id} 
      ORDER BY created_at DESC
      LIMIT 50
    `;

    const qrCodes = await Promise.all(
      result.map(async (row) => {
        // Generate QR code image from stored data
        const qrCodeDataURL = await QRCode.toDataURL(
          JSON.stringify(row.qr_data),
          {
            errorCorrectionLevel: 'M',
            margin: 1,
            color: {
              dark: '#000000',
              light: '#FFFFFF',
            },
            width: 256,
          }
        );

        return {
          id: row.id,
          purpose: row.purpose,
          qrData: row.qr_data,
          qrCodeUrl: qrCodeDataURL,
          expiresAt: row.expires_at,
          isActive: !row.used && new Date(row.expires_at) > new Date(),
          createdAt: row.created_at,
          usedAt: row.used_at,
        };
      })
    );

    return NextResponse.json({
      success: true,
      qrCodes,
    });
  } catch (error) {
    console.error('Error fetching QR codes:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace',
      timestamp: new Date().toISOString(),
    });
    return NextResponse.json(
      {
        message: 'Internal server error',
        error:
          process.env.NODE_ENV === 'development'
            ? error instanceof Error
              ? error.message
              : 'Unknown error'
            : undefined,
      },
      { status: 500 }
    );
  }
}
