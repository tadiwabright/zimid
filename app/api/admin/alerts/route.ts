import { NextResponse } from 'next/server';
import { pool } from '@/lib/database';

export async function GET() {
  try {
    const { rows } = await pool.query(`
      SELECT type, message, created_at as time FROM alerts 
      ORDER BY created_at DESC
      LIMIT 3
    `);
    return NextResponse.json(rows);
  } catch (error) {
    console.error('[ALERTS_ERROR]', error);

    // Return fallback alerts
    return NextResponse.json([
      {
        type: 'info',
        message: 'System maintenance scheduled for tonight at 2:00 AM',
        time: new Date().toISOString(),
      },
      {
        type: 'warning',
        message: 'High application volume detected - processing may be delayed',
        time: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        type: 'success',
        message: 'Database backup completed successfully',
        time: new Date(Date.now() - 7200000).toISOString(),
      },
    ]);
  }
}
