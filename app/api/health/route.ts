import { NextResponse } from 'next/server';
import { sql } from '@/lib/database';

export async function GET() {
  const healthCheck = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    checks: {
      database: false,
      environment: false,
    },
    errors: [] as string[],
  };

  try {
    // Check database connection
    try {
      await sql`SELECT 1`;
      healthCheck.checks.database = true;
    } catch (error: any) {
      healthCheck.checks.database = false;
      healthCheck.errors.push(`Database connection failed: ${error.message}`);
    }

    // Check only critical environment variables
    const requiredEnvVars = ['DATABASE_URL', 'NEXTAUTH_SECRET', 'NEXTAUTH_URL'];

    const missingEnvVars = requiredEnvVars.filter(
      (envVar) => !process.env[envVar]
    );
    if (missingEnvVars.length > 0) {
      healthCheck.checks.environment = false;
      healthCheck.errors.push(
        `Missing environment variables: ${missingEnvVars.join(', ')}`
      );
    } else {
      healthCheck.checks.environment = true;
    }

    // Check if all checks passed
    const allChecksPassed = Object.values(healthCheck.checks).every(
      (check) => check === true
    );
    healthCheck.status = allChecksPassed ? 'healthy' : 'unhealthy';

    return NextResponse.json(healthCheck, {
      status: allChecksPassed ? 200 : 503,
    });
  } catch (error: any) {
    healthCheck.status = 'error';
    healthCheck.errors.push(`Health check failed: ${error.message}`);
    return NextResponse.json(healthCheck, { status: 500 });
  }
}
