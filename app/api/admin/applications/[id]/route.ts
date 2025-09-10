import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/database';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const { rows } = await pool.query(
      `
      SELECT 
        a.*,
        u.first_name,
        u.last_name,
        u.email,
        u.phone
      FROM applications a
      JOIN users u ON a.user_id = u.id
      WHERE a.id = $1
    `,
      [id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    const application = rows[0];

    return NextResponse.json({
      id: application.id,
      user: {
        firstName: application.first_name,
        lastName: application.last_name,
        email: application.email,
        phone: application.phone,
      },
      type: application.type,
      status: application.status,
      personalInfo: application.personal_info || {
        firstName: application.first_name,
        lastName: application.last_name,
        gender: 'Not specified',
        dateOfBirth: '1990-01-01',
        placeOfBirth: 'Zimbabwe',
        nationality: 'Zimbabwean',
        currentAddress: 'Not specified',
      },
      documents: application.documents || {},
      submittedAt: application.created_at,
      updatedAt: application.updated_at,
      office: 'Harare Central',
    });
  } catch (error) {
    console.error('Error fetching application:', error);
    return NextResponse.json(
      { error: 'Failed to fetch application' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { status } = await request.json();

    if (!status) {
      return NextResponse.json(
        { error: 'Status is required' },
        { status: 400 }
      );
    }

    const { rows } = await pool.query(
      `
      UPDATE applications 
      SET status = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING *
    `,
      [status, id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      application: rows[0],
    });
  } catch (error) {
    console.error('Error updating application:', error);
    return NextResponse.json(
      { error: 'Failed to update application' },
      { status: 500 }
    );
  }
}
