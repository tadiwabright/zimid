export interface AnalyticsData {
  applications: ApplicationAnalytics[];
  summary: AnalyticsSummary;
  trends: TrendData;
}

export interface ApplicationAnalytics {
  id: string;
  status: 'approved' | 'pending' | 'rejected' | 'completed';
  created_at: string;
  processed_at?: string;
  office_id: string;
  office_name: string;
  type: 'new' | 'renewal' | 'replacement';
}

export interface AnalyticsSummary {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  completed: number;
  successRate: number;
  averageProcessingTime: number; // in days
}

export interface TrendData {
  weekly: TimeSeriesData[];
  monthly: TimeSeriesData[];
  yearly: TimeSeriesData[];
}

export interface TimeSeriesData {
  period: string; // ISO date string or period identifier
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  completed: number;
  successRate: number;
  change: number; // percentage change from previous period
  trend: 'up' | 'down' | 'stable';
}

export interface ChartDataPoint {
  name: string;
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  completed: number;
  successRate: number;
}

export interface FilterOptions {
  timeRange: 'week' | 'month' | 'year' | 'custom';
  startDate?: string;
  endDate?: string;
  office?: string;
  status?: string[];
}

export interface AnalyticsMetrics {
  totalApplications: number;
  successfulApplications: number;
  successRate: number;
  averageProcessingTime: number;
  peakApplicationPeriod: string;
  topPerformingOffice: string;
  growthRate: number;
  trendsDirection: 'increasing' | 'decreasing' | 'stable';
}
