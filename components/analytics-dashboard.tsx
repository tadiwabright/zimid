'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  Users,
  FileText,
  CheckCircle,
  Clock,
  AlertTriangle,
  Activity,
  Target,
} from 'lucide-react';
import {
  AnalyticsData,
  FilterOptions,
  ChartDataPoint,
  AnalyticsMetrics,
} from '@/lib/analytics-types';

interface AnalyticsDashboardProps {
  className?: string;
}

const COLORS = {
  approved: '#22c55e',
  pending: '#f59e0b',
  rejected: '#ef4444',
  completed: '#3b82f6',
  total: '#6b7280',
};

const PIE_COLORS = ['#22c55e', '#f59e0b', '#ef4444', '#3b82f6'];

export default function AnalyticsDashboard({
  className,
}: AnalyticsDashboardProps) {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(
    null
  );
  const [metrics, setMetrics] = useState<AnalyticsMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterOptions>({
    timeRange: 'month',
  });

  useEffect(() => {
    fetchAnalyticsData();
  }, [filter]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/admin/analytics?${new URLSearchParams({
          timeRange: filter.timeRange,
          ...(filter.startDate && { startDate: filter.startDate }),
          ...(filter.endDate && { endDate: filter.endDate }),
          ...(filter.office && { office: filter.office }),
          ...(filter.status && { status: filter.status.join(',') }),
        })}`
      );

      if (response.ok) {
        const data = await response.json();
        setAnalyticsData(data.analytics);
        setMetrics(data.metrics);
      } else {
        // Fallback mock data for development
        setAnalyticsData(getMockAnalyticsData());
        setMetrics(getMockMetrics());
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      setAnalyticsData(getMockAnalyticsData());
      setMetrics(getMockMetrics());
    } finally {
      setLoading(false);
    }
  };

  const getMockAnalyticsData = (): AnalyticsData => {
    const generateTimeSeriesData = (periods: number) => {
      return Array.from({ length: periods }, (_, i) => {
        const baseTotal = 150 + Math.floor(Math.random() * 100);
        const approved = Math.floor(baseTotal * 0.7);
        const pending = Math.floor(baseTotal * 0.15);
        const rejected = Math.floor(baseTotal * 0.1);
        const completed = baseTotal - approved - pending - rejected;

        return {
          period:
            filter.timeRange === 'week'
              ? `Week ${i + 1}`
              : filter.timeRange === 'month'
                ? new Date(2024, i, 1).toLocaleDateString('en-US', {
                    month: 'short',
                  })
                : `${2020 + i}`,
          total: baseTotal,
          approved,
          pending,
          rejected,
          completed,
          successRate: Math.round((approved / baseTotal) * 100),
          change: Math.floor(Math.random() * 20) - 10,
          trend: Math.random() > 0.5 ? 'up' : ('down' as 'up' | 'down'),
        };
      });
    };

    return {
      applications: [],
      summary: {
        total: 1250,
        approved: 875,
        pending: 188,
        rejected: 125,
        completed: 62,
        successRate: 70,
        averageProcessingTime: 5.2,
      },
      trends: {
        weekly: generateTimeSeriesData(4),
        monthly: generateTimeSeriesData(12),
        yearly: generateTimeSeriesData(5),
      },
    };
  };

  const getMockMetrics = (): AnalyticsMetrics => ({
    totalApplications: 1250,
    successfulApplications: 875,
    successRate: 70,
    averageProcessingTime: 5.2,
    peakApplicationPeriod: 'March 2024',
    topPerformingOffice: 'Harare Central',
    growthRate: 15.3,
    trendsDirection: 'increasing',
  });

  const getChartData = (): ChartDataPoint[] => {
    if (!analyticsData) return [];

    const trendData =
      filter.timeRange === 'week'
        ? analyticsData.trends.weekly
        : filter.timeRange === 'month'
          ? analyticsData.trends.monthly
          : analyticsData.trends.yearly;

    return trendData.map((item) => ({
      name: item.period,
      total: item.total,
      approved: item.approved,
      pending: item.pending,
      rejected: item.rejected,
      completed: item.completed,
      successRate: item.successRate,
    }));
  };

  const getPieData = () => {
    if (!analyticsData) return [];

    return [
      {
        name: 'Approved',
        value: analyticsData.summary.approved,
        color: COLORS.approved,
      },
      {
        name: 'Pending',
        value: analyticsData.summary.pending,
        color: COLORS.pending,
      },
      {
        name: 'Rejected',
        value: analyticsData.summary.rejected,
        color: COLORS.rejected,
      },
      {
        name: 'Completed',
        value: analyticsData.summary.completed,
        color: COLORS.completed,
      },
    ];
  };

  const MetricCard = ({
    title,
    value,
    icon: Icon,
    trend,
    change,
    color = 'zim-green',
  }: {
    title: string;
    value: string | number;
    icon: any;
    trend?: 'up' | 'down' | 'stable';
    change?: number;
    color?: string;
  }) => (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-zim-black">{value}</p>
            {change !== undefined && (
              <div className="flex items-center mt-2">
                {trend === 'up' ? (
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                ) : trend === 'down' ? (
                  <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                ) : null}
                <span
                  className={`text-sm ${
                    trend === 'up'
                      ? 'text-green-500'
                      : trend === 'down'
                        ? 'text-red-500'
                        : 'text-gray-500'
                  }`}
                >
                  {change > 0 ? '+' : ''}
                  {change}%
                </span>
              </div>
            )}
          </div>
          <Icon className={`w-8 h-8 text-${color}`} />
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-pulse flex flex-col items-center">
          <Activity className="w-8 h-8 text-zim-green mb-2" />
          <p className="text-zim-black">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!analyticsData || !metrics) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-500">Failed to load analytics data</p>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Filter Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-zim-black">
            <Calendar className="w-5 h-5 mr-2" />
            Analytics Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <Select
              value={filter.timeRange}
              onValueChange={(value) =>
                setFilter({ ...filter, timeRange: value as any })
              }
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select time range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">Weekly</SelectItem>
                <SelectItem value="month">Monthly</SelectItem>
                <SelectItem value="year">Yearly</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => fetchAnalyticsData()}
              className="bg-zim-green text-white hover:bg-zim-green/90"
            >
              Refresh Data
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Applications"
          value={metrics.totalApplications.toLocaleString()}
          icon={FileText}
          trend={metrics.trendsDirection === 'increasing' ? 'up' : 'down'}
          change={metrics.growthRate}
        />
        <MetricCard
          title="Success Rate"
          value={`${metrics.successRate}%`}
          icon={Target}
          trend="up"
          change={5.2}
          color="zim-green"
        />
        <MetricCard
          title="Avg Processing Time"
          value={`${metrics.averageProcessingTime} days`}
          icon={Clock}
          trend="down"
          change={-8.1}
          color="zim-yellow"
        />
        <MetricCard
          title="Peak Period"
          value={metrics.peakApplicationPeriod}
          icon={TrendingUp}
          color="zim-black"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Applications Trend Chart */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-zim-black">
                Applications Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={getChartData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="approved"
                    stackId="1"
                    stroke={COLORS.approved}
                    fill={COLORS.approved}
                    name="Approved"
                  />
                  <Area
                    type="monotone"
                    dataKey="pending"
                    stackId="1"
                    stroke={COLORS.pending}
                    fill={COLORS.pending}
                    name="Pending"
                  />
                  <Area
                    type="monotone"
                    dataKey="rejected"
                    stackId="1"
                    stroke={COLORS.rejected}
                    fill={COLORS.rejected}
                    name="Rejected"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-zim-black">
              Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={getPieData()}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                  }
                >
                  {getPieData().map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Success Rate Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-zim-black">Success Rate Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={getChartData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip formatter={(value) => [`${value}%`, 'Success Rate']} />
              <Legend />
              <Line
                type="monotone"
                dataKey="successRate"
                stroke={COLORS.approved}
                strokeWidth={3}
                name="Success Rate (%)"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Applications Volume Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-zim-black">
            Applications Volume by Period
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={getChartData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="approved" fill={COLORS.approved} name="Approved" />
              <Bar dataKey="pending" fill={COLORS.pending} name="Pending" />
              <Bar dataKey="rejected" fill={COLORS.rejected} name="Rejected" />
              <Bar
                dataKey="completed"
                fill={COLORS.completed}
                name="Completed"
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
