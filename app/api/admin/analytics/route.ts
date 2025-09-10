import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/database';
import {
  AnalyticsData,
  AnalyticsMetrics,
  TimeSeriesData,
} from '@/lib/analytics-types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get('timeRange') || 'month';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const office = searchParams.get('office');
    const status = searchParams.get('status')?.split(',');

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
      case 'custom':
        if (startDate && endDate) {
          dateFilter = `AND submitted_at >= '${startDate}' AND submitted_at <= '${endDate}'`;
        }
        break;
    }

    // Build additional filters
    let additionalFilters = '';
    if (office) {
      additionalFilters += ` AND selected_office = '${office}'`;
    }
    if (status && status.length > 0) {
      const statusList = status.map((s) => `'${s}'`).join(',');
      additionalFilters += ` AND status IN (${statusList})`;
    }

    // Get summary statistics
    const summaryQuery = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
        SUM(CASE WHEN status IN ('submitted', 'under-review') THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        AVG(CASE 
          WHEN status IN ('approved', 'completed') AND updated_at IS NOT NULL AND submitted_at IS NOT NULL
          THEN EXTRACT(EPOCH FROM (updated_at - submitted_at)) / 86400.0
          ELSE NULL 
        END) as avg_processing_time
      FROM applications 
      WHERE 1=1 ${dateFilter} ${additionalFilters}
    `;

    const summaryResult = await query(summaryQuery);
    const summaryRow = summaryResult.rows[0];

    const summary = {
      total: parseInt(summaryRow.total) || 0,
      approved: parseInt(summaryRow.approved) || 0,
      pending: parseInt(summaryRow.pending) || 0,
      rejected: parseInt(summaryRow.rejected) || 0,
      completed: parseInt(summaryRow.completed) || 0,
      successRate:
        parseInt(summaryRow.total) > 0
          ? Math.round(
              ((parseInt(summaryRow.approved) +
                parseInt(summaryRow.completed)) /
                parseInt(summaryRow.total)) *
                100
            )
          : 0,
      averageProcessingTime: parseFloat(summaryRow.avg_processing_time) || 0,
    };

    // Generate time series data based on time range
    const timeSeriesData: TimeSeriesData[] = [];

    if (timeRange === 'week') {
      // Generate daily data for the past week
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dayStart = new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate()
        );
        const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

        const dayQuery = `
          SELECT 
            COUNT(*) as total,
            SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
            SUM(CASE WHEN status IN ('submitted', 'under-review') THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
            SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
          FROM applications 
          WHERE submitted_at >= '${dayStart.toISOString()}' 
            AND submitted_at < '${dayEnd.toISOString()}'
            ${additionalFilters}
        `;

        const dayResult = await query(dayQuery);
        const dayRow = dayResult.rows[0];
        const total = parseInt(dayRow.total) || 0;
        const approved = parseInt(dayRow.approved) || 0;
        const completed = parseInt(dayRow.completed) || 0;
        const successRate =
          total > 0 ? Math.round(((approved + completed) / total) * 100) : 0;

        timeSeriesData.push({
          period: date.toLocaleDateString('en-US', { weekday: 'short' }),
          total,
          approved,
          pending: parseInt(dayRow.pending) || 0,
          rejected: parseInt(dayRow.rejected) || 0,
          completed,
          successRate,
          change: 0, // Calculate based on previous period
          trend: 'stable',
        });
      }
    } else if (timeRange === 'month') {
      // Generate monthly data for the past 12 months
      for (let i = 11; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);

        const monthQuery = `
          SELECT 
            COUNT(*) as total,
            SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
            SUM(CASE WHEN status IN ('submitted', 'under-review') THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
            SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
          FROM applications 
          WHERE submitted_at >= '${monthStart.toISOString()}' 
            AND submitted_at <= '${monthEnd.toISOString()}'
            ${additionalFilters}
        `;

        const monthResult = await query(monthQuery);
        const monthRow = monthResult.rows[0];
        const total = parseInt(monthRow.total) || 0;
        const approved = parseInt(monthRow.approved) || 0;
        const completed = parseInt(monthRow.completed) || 0;
        const successRate =
          total > 0 ? Math.round(((approved + completed) / total) * 100) : 0;

        timeSeriesData.push({
          period: date.toLocaleDateString('en-US', {
            month: 'short',
            year: 'numeric',
          }),
          total,
          approved,
          pending: parseInt(monthRow.pending) || 0,
          rejected: parseInt(monthRow.rejected) || 0,
          completed,
          successRate,
          change: 0,
          trend: 'stable',
        });
      }
    } else {
      // Generate yearly data for the past 5 years
      for (let i = 4; i >= 0; i--) {
        const year = now.getFullYear() - i;
        const yearStart = new Date(year, 0, 1);
        const yearEnd = new Date(year, 11, 31);

        const yearQuery = `
          SELECT 
            COUNT(*) as total,
            SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
            SUM(CASE WHEN status IN ('submitted', 'under-review') THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
            SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
          FROM applications 
          WHERE submitted_at >= '${yearStart.toISOString()}' 
            AND submitted_at <= '${yearEnd.toISOString()}'
            ${additionalFilters}
        `;

        const yearResult = await query(yearQuery);
        const yearRow = yearResult.rows[0];
        const total = parseInt(yearRow.total) || 0;
        const approved = parseInt(yearRow.approved) || 0;
        const completed = parseInt(yearRow.completed) || 0;
        const successRate =
          total > 0 ? Math.round(((approved + completed) / total) * 100) : 0;

        timeSeriesData.push({
          period: year.toString(),
          total,
          approved,
          pending: parseInt(yearRow.pending) || 0,
          rejected: parseInt(yearRow.rejected) || 0,
          completed,
          successRate,
          change: 0,
          trend: 'stable',
        });
      }
    }

    // Calculate trends and changes
    for (let i = 1; i < timeSeriesData.length; i++) {
      const current = timeSeriesData[i];
      const previous = timeSeriesData[i - 1];

      if (previous.total > 0) {
        current.change = Math.round(
          ((current.total - previous.total) / previous.total) * 100
        );
        current.trend =
          current.change > 5 ? 'up' : current.change < -5 ? 'down' : 'stable';
      }
    }

    // Calculate metrics
    const totalGrowth =
      timeSeriesData.length > 1
        ? ((timeSeriesData[timeSeriesData.length - 1].total -
            timeSeriesData[0].total) /
            (timeSeriesData[0].total || 1)) *
          100
        : 0;

    const metrics: AnalyticsMetrics = {
      totalApplications: summary.total,
      successfulApplications: summary.approved + summary.completed,
      successRate: summary.successRate,
      averageProcessingTime:
        Math.round(summary.averageProcessingTime * 10) / 10,
      peakApplicationPeriod: timeSeriesData.reduce(
        (max, current) => (current.total > max.total ? current : max),
        timeSeriesData[0] || { total: 0, period: 'N/A' }
      ).period,
      topPerformingOffice: 'Harare Central', // This would need a separate query
      growthRate: Math.round(totalGrowth * 10) / 10,
      trendsDirection:
        totalGrowth > 5
          ? 'increasing'
          : totalGrowth < -5
            ? 'decreasing'
            : 'stable',
    };

    const analyticsData: AnalyticsData = {
      applications: [], // Could include detailed application data if needed
      summary,
      trends: {
        weekly: timeRange === 'week' ? timeSeriesData : [],
        monthly: timeRange === 'month' ? timeSeriesData : [],
        yearly: timeRange === 'year' ? timeSeriesData : [],
      },
    };

    return NextResponse.json({
      analytics: analyticsData,
      metrics,
    });
  } catch (error) {
    console.error('Analytics API error:', error);

    // Return fallback data on error
    const fallbackData = {
      analytics: {
        applications: [],
        summary: {
          total: 0,
          approved: 0,
          pending: 0,
          rejected: 0,
          completed: 0,
          successRate: 0,
          averageProcessingTime: 0,
        },
        trends: {
          weekly: [],
          monthly: [],
          yearly: [],
        },
      },
      metrics: {
        totalApplications: 0,
        successfulApplications: 0,
        successRate: 0,
        averageProcessingTime: 0,
        peakApplicationPeriod: 'N/A',
        topPerformingOffice: 'N/A',
        growthRate: 0,
        trendsDirection: 'stable' as const,
      },
    };

    return NextResponse.json(fallbackData);
  }
}
