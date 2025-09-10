import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/database';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';

export async function GET(request: NextRequest) {
  try {
    // Verify staff authentication
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized - Please login again' },
        { status: 401 }
      );
    }

    // Verify user has staff permissions
    const userRole = session.user.role;

    if (!userRole || userRole === 'citizen') {
      return NextResponse.json(
        { success: false, message: 'Access denied - Staff access required' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get('timeRange') || 'month';

    // Build date filter based on time range
    let dateFilter = '';
    const now = new Date();

    switch (timeRange) {
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        dateFilter = `AND submitted_at >= '${weekAgo.toISOString()}'`;
        break;
      case 'month':
        const monthAgo = new Date(
          now.getFullYear(),
          now.getMonth() - 1,
          now.getDate()
        );
        dateFilter = `AND submitted_at >= '${monthAgo.toISOString()}'`;
        break;
      case 'year':
        const yearAgo = new Date(
          now.getFullYear() - 1,
          now.getMonth(),
          now.getDate()
        );
        dateFilter = `AND submitted_at >= '${yearAgo.toISOString()}'`;
        break;
    }

    // Get application trends data
    const applicationTrends = await sql`
      SELECT 
        DATE(submitted_at) as date,
        COUNT(*) as total,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
        SUM(CASE WHEN status IN ('submitted', 'under-review', 'biometric-pending') THEN 1 ELSE 0 END) as pending
      FROM applications 
      WHERE 1=1 ${sql.unsafe(dateFilter)}
      GROUP BY DATE(submitted_at)
      ORDER BY date DESC
      LIMIT 30
    `;

    // Get status distribution
    const statusDistribution = await sql`
      SELECT 
        status as name,
        COUNT(*) as value,
        CASE 
          WHEN status = 'approved' THEN '#10B981'
          WHEN status = 'rejected' THEN '#EF4444'
          WHEN status = 'under-review' THEN '#3B82F6'
          WHEN status = 'biometric-pending' THEN '#8B5CF6'
          WHEN status = 'completed' THEN '#059669'
          ELSE '#6B7280'
        END as color
      FROM applications 
      WHERE 1=1 ${sql.unsafe(dateFilter)}
      GROUP BY status
    `;

    // Get success rate over time
    const successRate = await sql`
      SELECT 
        DATE_TRUNC('week', submitted_at) as period,
        ROUND(
          (SUM(CASE WHEN status IN ('approved', 'completed') THEN 1 ELSE 0 END)::float / 
           COUNT(*)::float) * 100, 1
        ) as rate
      FROM applications 
      WHERE 1=1 ${sql.unsafe(dateFilter)}
      GROUP BY DATE_TRUNC('week', submitted_at)
      ORDER BY period DESC
      LIMIT 12
    `;

    // Get volume comparison
    const volumeComparison = await sql`
      SELECT 
        TO_CHAR(submitted_at, 'Mon YYYY') as period,
        COUNT(*) as applications,
        0 as growth
      FROM applications 
      WHERE 1=1 ${sql.unsafe(dateFilter)}
      GROUP BY TO_CHAR(submitted_at, 'Mon YYYY'), DATE_TRUNC('month', submitted_at)
      ORDER BY DATE_TRUNC('month', submitted_at) DESC
      LIMIT 12
    `;

    // Calculate growth rates for volume comparison
    const volumeWithGrowth = volumeComparison.map((item, index) => {
      if (index === volumeComparison.length - 1) {
        return {
          period: item.period,
          applications: item.applications,
          growth: 0,
        };
      }
      const nextMonth = volumeComparison[index + 1];
      const growth =
        nextMonth.applications > 0
          ? Math.round(
              ((item.applications - nextMonth.applications) /
                nextMonth.applications) *
                100
            )
          : 0;
      return {
        period: item.period,
        applications: item.applications,
        growth,
      };
    });

    return NextResponse.json({
      applicationTrends: applicationTrends.map((row) => ({
        date: row.date,
        total: parseInt(row.total),
        approved: parseInt(row.approved),
        rejected: parseInt(row.rejected),
        pending: parseInt(row.pending),
      })),
      statusDistribution: statusDistribution.map((row) => ({
        name: row.name,
        value: parseInt(row.value),
        color: row.color,
      })),
      successRate: successRate.map((row) => ({
        period: row.period,
        rate: parseFloat(row.rate),
      })),
      volumeComparison: volumeWithGrowth.map((row) => ({
        period: row.period,
        applications: parseInt(row.applications),
        growth: row.growth,
      })),
    });
  } catch (error) {
    console.error('Staff analytics API error:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred';
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch analytics data',
        error:
          process.env.NODE_ENV === 'development' ? errorMessage : undefined,
      },
      { status: 500 }
    );
  }
}
