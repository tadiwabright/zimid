import { NextResponse } from 'next/server';
import { sql } from '@/lib/database';

export async function GET() {
  try {
    console.log('Testing database connection...');

    // Test basic database connection
    const result = await sql`SELECT 1 as test`;
    console.log('Database connection test result:', result);

    // Check if applications table exists and has data
    const applicationsCount =
      await sql`SELECT COUNT(*) as count FROM applications`;
    console.log('Applications count:', applicationsCount);

    // Get a sample application if any exist
    const sampleApplications =
      await sql`SELECT id, type, status, submitted_at FROM applications LIMIT 3`;
    console.log('Sample applications:', sampleApplications);

    return NextResponse.json({
      success: true,
      dbConnection: true,
      applicationsCount: applicationsCount[0]?.count || 0,
      sampleApplications: sampleApplications,
    });
  } catch (error: unknown) {
    console.error('Database test error:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}
