import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const limit = parseInt(searchParams.get('limit') || '50');

    // Fetch citizens with optional search
    let citizensQuery;
    if (search) {
      citizensQuery = sql`
        SELECT 
          u.id,
          u.first_name,
          u.last_name,
          u.email,
          u.phone,
          u.is_verified,
          u.created_at,
          CASE WHEN d.id IS NOT NULL THEN true ELSE false END as has_digital_id
        FROM users u
        LEFT JOIN digital_ids d ON u.id = d.user_id
        WHERE u.role = 'citizen' 
          AND (u.first_name ILIKE ${`%${search}%`} 
               OR u.last_name ILIKE ${`%${search}%`} 
               OR u.email ILIKE ${`%${search}%`})
        ORDER BY u.first_name, u.last_name
        LIMIT ${limit}
      `;
    } else {
      citizensQuery = sql`
        SELECT 
          u.id,
          u.first_name,
          u.last_name,
          u.email,
          u.phone,
          u.is_verified,
          u.created_at,
          CASE WHEN d.id IS NOT NULL THEN true ELSE false END as has_digital_id
        FROM users u
        LEFT JOIN digital_ids d ON u.id = d.user_id
        WHERE u.role = 'citizen'
        ORDER BY u.first_name, u.last_name
        LIMIT ${limit}
      `;
    }

    const citizens = await citizensQuery;

    return NextResponse.json({
      success: true,
      citizens: citizens.map((citizen) => ({
        id: citizen.id,
        name: `${citizen.first_name} ${citizen.last_name}`,
        firstName: citizen.first_name,
        lastName: citizen.last_name,
        email: citizen.email,
        phone: citizen.phone,
        isVerified: citizen.is_verified,
        hasDigitalId: citizen.has_digital_id,
        createdAt: citizen.created_at,
      })),
    });
  } catch (error) {
    console.error('Error fetching citizens:', error);
    return NextResponse.json(
      { error: 'Failed to fetch citizens' },
      { status: 500 }
    );
  }
}
