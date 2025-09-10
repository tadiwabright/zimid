import { NextResponse } from 'next/server';
import { query } from '@/lib/database';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    const data = await request.json();

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Insert new staff
    const result = await query(
      `
      INSERT INTO users (
        first_name, 
        last_name, 
        email, 
        phone, 
        role, 
        password_hash,
        is_verified,
        active,
        created_at,
        updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, true, true, NOW(), NOW())
      RETURNING id
    `,
      [
        data.firstName,
        data.lastName,
        data.email,
        data.phone,
        data.role,
        hashedPassword,
      ]
    );

    if (result.rowCount === 0) {
      throw new Error('Failed to create staff account');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An error occurred' },
      { status: 400 }
    );
  }
}
