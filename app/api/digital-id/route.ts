import { type NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { sql } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Get user's digital ID
    const [digitalId] = await sql`
      SELECT 
        d.*,
        u.first_name,
        u.last_name,
        u.email,
        a.personal_info
      FROM digital_ids d
      JOIN users u ON d.user_id = u.id
      JOIN applications a ON d.application_id = a.id
      WHERE d.user_id = ${payload.userId} AND d.status = 'active'
      ORDER BY d.created_at DESC
      LIMIT 1
    `;

    if (!digitalId) {
      return NextResponse.json({ digitalId: null });
    }

    const personalInfo = digitalId.personal_info || {};

    const formattedDigitalId = {
      id: digitalId.id_number,
      fullName: `${digitalId.first_name} ${digitalId.last_name}`,
      dateOfBirth: personalInfo.dateOfBirth || '1990-05-15',
      placeOfBirth: personalInfo.placeOfBirth || 'Harare, Zimbabwe',
      nationality: personalInfo.nationality || 'Zimbabwean',
      gender: personalInfo.gender || 'Not specified',
      address: personalInfo.currentAddress || 'Address not provided',
      issueDate: digitalId.issue_date,
      expiryDate: digitalId.expiry_date,
      status: 'Active',
      digitalSignature: digitalId.digital_signature,
      qrCode: `data:image/svg+xml;base64,${Buffer.from(
        `
        <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
          <rect width="200" height="200" fill="white"/>
          <rect x="10" y="10" width="180" height="180" fill="black"/>
          <text x="100" y="110" text-anchor="middle" fill="white" font-size="14">QR Code</text>
          <text x="100" y="130" text-anchor="middle" fill="white" font-size="10">${digitalId.id_number}</text>
        </svg>
      `
      ).toString('base64')}`,
      photo: '/placeholder.svg?height=150&width=120&text=Photo',
    };

    return NextResponse.json({ digitalId: formattedDigitalId });
  } catch (error) {
    console.error('Digital ID fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
