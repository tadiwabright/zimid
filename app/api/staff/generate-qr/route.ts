import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { neon } from '@neondatabase/serverless';
import QRCode from 'qrcode';

const sql = neon(process.env.DATABASE_URL!);

export async function POST(request: NextRequest) {
  try {
    console.log('🔄 QR Generation API called');

    // Verify staff authentication
    console.log('🔍 Getting server session...');
    const session = await getServerSession(authOptions);
    console.log('👤 Session:', session ? 'Found' : 'Not found');

    if (!session?.user) {
      console.log('❌ No session or user found');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('👤 User role:', session.user.role);

    // Check if user is staff
    if (session.user.role !== 'staff' && session.user.role !== 'admin') {
      console.log('❌ Access denied. User role:', session.user.role);
      return NextResponse.json(
        { error: 'Access denied. Staff only.' },
        { status: 403 }
      );
    }

    console.log('📝 Parsing request body...');
    const { citizenId, purpose, expiryMinutes = 5 } = await request.json();
    console.log('📋 Request data:', { citizenId, purpose, expiryMinutes });

    if (!citizenId || !purpose) {
      console.log('❌ Missing required fields:', {
        citizenId: !!citizenId,
        purpose: !!purpose,
      });
      return NextResponse.json(
        {
          error: 'Citizen ID and purpose are required',
        },
        { status: 400 }
      );
    }

    // Verify citizen exists and has a digital ID
    console.log('🔍 Querying citizen data...');
    const citizenResult = await sql`
      SELECT u.id, u.first_name, u.last_name, u.email, d.id as digital_id
      FROM users u
      LEFT JOIN digital_ids d ON u.id = d.user_id AND d.status = 'active'
      WHERE u.id = ${citizenId} AND u.role = 'citizen'
    `;
    console.log(
      '👥 Citizen query result:',
      citizenResult.length,
      'records found'
    );

    if (citizenResult.length === 0) {
      return NextResponse.json(
        {
          error: 'Citizen not found',
        },
        { status: 404 }
      );
    }

    const citizen = citizenResult[0];

    if (!citizen.digital_id) {
      return NextResponse.json(
        {
          error: 'No active digital ID found for this citizen',
        },
        { status: 404 }
      );
    }

    // Generate session ID using crypto.randomUUID (built-in Node.js function)
    const qrSessionId = crypto.randomUUID();

    // Generate QR code data
    const qrData = {
      type: 'citizen_digital_id',
      userId: citizen.id,
      digitalIdId: citizen.digital_id,
      purpose: purpose,
      generatedBy: session.user.id,
      timestamp: Date.now(),
      expiresAt: Date.now() + expiryMinutes * 60 * 1000,
      signature: `ZW-${qrSessionId.slice(0, 8)}`,
    };

    // Generate QR code image
    const qrCodeDataURL = await QRCode.toDataURL(JSON.stringify(qrData), {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });

    // Store QR session in database (let database generate UUID for id)
    await sql`
      INSERT INTO qr_code_sessions (
        user_id, digital_id_id, qr_data, purpose, generated_by, expires_at, used
      ) VALUES (
        ${citizen.id}, 
        ${citizen.digital_id}, 
        ${JSON.stringify(qrData)}, 
        ${purpose}, 
        ${session.user.id}, 
        ${new Date(qrData.expiresAt)}, 
        false
      )
    `;

    // Log QR generation activity (let database generate UUID for id)
    await sql`
      INSERT INTO qr_code_logs (
        user_id, action, details, performed_by
      ) VALUES (
        ${citizen.id}, 
        'qr_generated', 
        ${JSON.stringify({ purpose, expiryMinutes, generatedBy: session.user.id })}, 
        ${session.user.id}
      )
    `;

    return NextResponse.json({
      success: true,
      qrCode: qrCodeDataURL,
      qrData: qrData,
      citizen: {
        id: citizen.id,
        name: `${citizen.first_name} ${citizen.last_name}`,
        email: citizen.email,
      },
      expiresAt: qrData.expiresAt,
    });
  } catch (error) {
    console.error('❌ Error generating QR code:', error);
    console.error(
      '📍 Error stack:',
      error instanceof Error ? error.stack : 'No stack trace'
    );
    return NextResponse.json(
      {
        error: 'Failed to generate QR code',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Verify staff authentication
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is staff
    if (session.user.role !== 'staff' && session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Access denied. Staff only.' },
        { status: 403 }
      );
    }

    // Get QR generation history for the staff member
    const qrHistory = await sql`
      SELECT 
        qcs.id,
        qcs.created_at,
        qcs.expires_at,
        qcs.used,
        qcs.purpose,
        u.first_name,
        u.last_name,
        u.email
      FROM qr_code_sessions qcs
      JOIN users u ON qcs.user_id = u.id
      WHERE qcs.generated_by = ${session.user.id}
      ORDER BY qcs.created_at DESC
      LIMIT 50
    `;

    return NextResponse.json({
      success: true,
      qrHistory: qrHistory,
    });
  } catch (error) {
    console.error('Error fetching QR history:', error);
    return NextResponse.json(
      { error: 'Failed to fetch QR history' },
      { status: 500 }
    );
  }
}
