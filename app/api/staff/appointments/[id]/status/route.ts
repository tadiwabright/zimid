import { NextResponse } from 'next/server';
import { query } from '@/lib/database';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { status } = await request.json();
    const validStatuses = ['confirmed', 'pending', 'completed', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, message: 'Invalid status value' },
        { status: 400 }
      );
    }

    const result = await query(
      `UPDATE appointments 
       SET status = $1, updated_at = NOW() 
       WHERE id = $2 
       RETURNING *`,
      [status, id]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { success: false, message: 'Appointment not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      appointment: result.rows[0],
      message: 'Status updated successfully',
    });
  } catch (error: any) {
    console.error('Failed to update appointment status:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to update appointment status',
        error:
          process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
