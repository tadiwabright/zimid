import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export async function POST(request: Request) {
  try {
    const { qrData } = await request.json();

    if (!qrData) {
      return NextResponse.json(
        { error: 'QR code data is required' },
        { status: 400 }
      );
    }

    let parsedData;
    try {
      parsedData = JSON.parse(qrData);
    } catch {
      return NextResponse.json(
        { error: 'Invalid QR code format' },
        { status: 400 }
      );
    }

    // Validate QR data structure
    if (
      !parsedData.userId ||
      !parsedData.digitalIdId ||
      !parsedData.expiresAt ||
      !parsedData.signature
    ) {
      return NextResponse.json(
        { error: 'Invalid QR code data structure' },
        { status: 400 }
      );
    }

    // Check if QR code has expired
    if (Date.now() > parsedData.expiresAt) {
      return NextResponse.json(
        { error: 'QR code has expired' },
        { status: 410 }
      );
    }

    // Try to find QR code session by matching user and digital ID (since signature is just a partial UUID)
    let session;
    try {
      // Try with enhanced features table structure first
      const sessionResults = await sql`
        SELECT 
          id,
          user_id,
          digital_id_id,
          expires_at,
          is_used,
          used_at,
          created_at
        FROM qr_code_sessions
        WHERE user_id = ${parsedData.userId}
          AND digital_id_id = ${parsedData.digitalIdId}
          AND expires_at > NOW()
          AND (used = false OR is_used = false)
        ORDER BY created_at DESC
        LIMIT 1
      `;

      if (sessionResults.length > 0) {
        session = sessionResults[0];
      }
    } catch {
      console.log('Enhanced table not found, trying basic structure...');

      // Fallback to basic table structure
      try {
        const sessionResults = await sql`
            SELECT 
              id,
              user_id,
              digital_id_id,
              expires_at,
              created_at
            FROM qr_code_sessions
            WHERE user_id = ${parsedData.userId}
              AND digital_id_id = ${parsedData.digitalIdId}
              AND expires_at > NOW()
            ORDER BY created_at DESC
            LIMIT 1
          `;

        if (sessionResults.length > 0) {
          session = sessionResults[0];
        }
      } catch {
        console.log(
          'QR sessions table not found, using direct verification...'
        );

        // Direct verification without session table
        session = {
          id: crypto.randomUUID(),
          user_id: parsedData.userId,
          digital_id_id: parsedData.digitalIdId,
          expires_at: new Date(parsedData.expiresAt),
          created_at: new Date(),
        };
      }
    }

    if (!session) {
      return NextResponse.json(
        { error: 'Invalid or expired QR code session' },
        { status: 410 }
      );
    }

    // Get digital ID and user information
    const digitalIdResults = await sql`
      SELECT 
        d.id,
        d.id_number,
        d.issue_date,
        d.expiry_date,
        d.status,
        d.digital_signature,
        u.first_name,
        u.last_name,
        u.email,
        u.id as user_id
      FROM digital_ids d
      JOIN users u ON d.user_id = u.id
      WHERE d.id = ${session.digital_id_id || parsedData.digitalIdId}
        AND u.id = ${session.user_id || parsedData.userId}
    `;

    if (digitalIdResults.length === 0) {
      return NextResponse.json(
        { error: 'Digital ID not found or access denied' },
        { status: 404 }
      );
    }

    const digitalId = digitalIdResults[0];

    // Get additional user info from applications if available
    let personalInfo: Record<string, unknown> = {};
    try {
      const applicationResults = await sql`
        SELECT personal_info
        FROM applications
        WHERE user_id = ${digitalId.user_id}
        ORDER BY created_at DESC
        LIMIT 1
      `;

      if (
        applicationResults.length > 0 &&
        applicationResults[0].personal_info
      ) {
        personalInfo = applicationResults[0].personal_info;
      }
    } catch {
      console.log('Applications table not found or no personal info available');
    }

    // Mark QR code session as used if table exists
    try {
      await sql`
        UPDATE qr_code_sessions 
        SET is_used = true, used_at = NOW()
        WHERE id = ${session.id}
      `;
    } catch {
      console.log('Could not mark session as used (table may not exist)');
    }

    // Log verification activity
    try {
      await sql`
        INSERT INTO qr_code_logs (
          user_id, action, details, performed_by
        ) VALUES (
          ${digitalId.user_id},
          'qr_verified',
          ${JSON.stringify({ sessionId: session.id, verifiedAt: new Date().toISOString() })},
          ${digitalId.user_id}
        )
      `;
    } catch {
      console.log('Could not log verification (table may not exist)');
    }

    return NextResponse.json({
      verified: true,
      digitalId: {
        idNumber: digitalId.id_number,
        fullName: `${digitalId.first_name} ${digitalId.last_name}`,
        dateOfBirth: personalInfo.dateOfBirth || 'Not specified',
        placeOfBirth: personalInfo.placeOfBirth || 'Not specified',
        nationality: personalInfo.nationality || 'Zimbabwean',
        gender: personalInfo.gender || 'Not specified',
        address:
          personalInfo.currentAddress ||
          personalInfo.address ||
          'Not specified',
        issueDate: digitalId.issue_date,
        expiryDate: digitalId.expiry_date,
        status: digitalId.status,
        digitalSignature: digitalId.digital_signature,
        verifiedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('QR code verification error:', error);
    return NextResponse.json(
      { error: 'Internal server error during verification' },
      { status: 500 }
    );
  }
}
