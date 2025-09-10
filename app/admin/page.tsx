'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  Settings,
  Download,
  Shield,
  MapPin,
  BarChart3,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import AnalyticsDashboard from '@/components/analytics-dashboard';

interface Application {
  id: string;
  first_name: string;
  last_name: string;
  type: string;
  status: string;
  office_name: string;
  created_at: string;
}

interface Alert {
  type: string;
  message: string;
  time: string;
}

interface Stats {
  totalApplications: number;
  pendingReview: number;
  approved: number;
  rejected: number;
  activeStaff: number;
  officesOnline: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentApplications, setRecentApplications] = useState<Application[]>(
    []
  );
  const [systemAlerts, setSystemAlerts] = useState<Alert[]>([]);
  const [error, setError] = useState<string | null>(null); // Explicitly type as string or null
  const [showAnalytics, setShowAnalytics] = useState(false);

  useEffect(() => {
    // Update your dashboard component's fetch function
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        // First check if API is reachable
        const healthCheck = await fetch('/api/admin/stats');
        if (healthCheck.status === 500) {
          throw new Error('Backend service unavailable');
        }

        const [statsRes, appsRes, alertsRes] = await Promise.all([
          fetch('/api/admin/stats'),
          fetch('/api/admin/applications/recent'),
          fetch('/api/admin/alerts'),
        ]);

        // Handle each response individually
        if (!statsRes.ok) {
          const errorData = await statsRes.json().catch(() => ({}));
          throw new Error(errorData.error || 'Failed to load statistics');
        }

        const [statsData, appsData, alertsData] = await Promise.all([
          statsRes.json(),
          appsRes.ok ? appsRes.json() : [],
          alertsRes.ok ? alertsRes.json() : [],
        ]);

        setStats(statsData);
        setRecentApplications(appsData);
        setSystemAlerts(alertsData);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Database operation failed';
        console.error('Dashboard error:', errorMessage);
        setError(errorMessage);
        toast.error(errorMessage);

        // Fallback data that matches your Stats interface
        setStats({
          totalApplications: 0,
          pendingReview: 0,
          approved: 0,
          rejected: 0,
          activeStaff: 0,
          officesOnline: 0,
        });
        setRecentApplications([]);
        setSystemAlerts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleExportReport = async () => {
    try {
      const response = await fetch('/api/admin/reports/generate', {
        method: 'POST',
      });

      if (!response.ok) throw new Error('Failed to generate report');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'eid-report.xlsx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Report downloaded successfully');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export report');
    }
  };

  const handlePrint = () => {
    toast.info('Preparing document for printing...');
    setTimeout(() => window.print(), 1000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <Shield className="w-12 h-12 text-zim-green mb-4" />
          <p className="text-zim-black">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-6 max-w-md bg-red-50 text-zim-red rounded-lg">
          <h3 className="font-bold text-lg mb-2">Failed to load dashboard</h3>
          <Button
            variant="outline"
            onClick={() => window.location.reload()}
            className="mt-4"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Applications',
      value: stats.totalApplications,
      icon: FileText,
      color: 'zim-green',
    },
    {
      title: 'Pending Review',
      value: stats.pendingReview,
      icon: Clock,
      color: 'zim-yellow',
    },
    {
      title: 'Approved',
      value: stats.approved,
      icon: CheckCircle,
      color: 'zim-green',
    },
    {
      title: 'Rejected',
      value: stats.rejected,
      icon: AlertTriangle,
      color: 'zim-red',
    },
    {
      title: 'Active Staff',
      value: stats.activeStaff,
      icon: Users,
      color: 'zim-black',
    },
    {
      title: 'Offices Online',
      value: `${stats.officesOnline}/20`,
      icon: MapPin,
      color: 'zim-green',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b print:hidden">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-zim-black rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-zim-black">
                  Admin Dashboard
                </h1>
                <p className="text-gray-600">Zimbabwe eID Management System</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                variant={showAnalytics ? 'default' : 'outline'}
                size="sm"
                onClick={() => setShowAnalytics(!showAnalytics)}
                className={
                  showAnalytics
                    ? 'bg-zim-green text-white hover:bg-zim-green/90'
                    : ''
                }
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                {showAnalytics ? 'Hide Analytics' : 'Show Analytics'}
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportReport}>
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push('/admin/settings')}
              >
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 mb-8">
          {statCards.map((card, index) => (
            <Card key={index} className={`border-${card.color}/20`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">{card.title}</p>
                    <p className="text-2xl font-bold text-zim-black">
                      {typeof card.value === 'number'
                        ? card.value.toLocaleString()
                        : card.value}
                    </p>
                  </div>
                  <card.icon className={`w-8 h-8 text-${card.color}`} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Analytics Dashboard */}
        {showAnalytics && (
          <div className="mb-8">
            <AnalyticsDashboard />
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Recent Applications */}
          <div className="lg:col-span-2">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center text-zim-black">
                  <FileText className="w-5 h-5 mr-2" />
                  Recent Applications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentApplications.map((app) => (
                    <Link
                      key={app.id}
                      href={`/admin/applications/${app.id}`}
                      className="block hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <div>
                              <p className="font-medium text-zim-black">
                                {app.first_name} {app.last_name}
                              </p>
                              <p className="text-sm text-gray-600">
                                {app.id} • {app.type}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge
                            className={
                              app.status === 'Approved'
                                ? 'bg-zim-green text-white'
                                : app.status === 'Completed'
                                  ? 'bg-zim-black text-white'
                                  : app.status === 'Pending Review'
                                    ? 'bg-zim-yellow text-zim-black'
                                    : 'bg-gray-100 text-gray-800'
                            }
                          >
                            {app.status}
                          </Badge>
                          <p className="text-xs text-gray-500 mt-1">
                            {app.office_name}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* System Alerts */}
          <div>
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center text-zim-black">
                  <AlertTriangle className="w-5 h-5 mr-2" />
                  System Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {systemAlerts.map((alert, index) => (
                    <div
                      key={index}
                      className="flex items-start space-x-3 p-3 border rounded-lg"
                    >
                      <div
                        className={`w-2 h-2 rounded-full mt-2 ${
                          alert.type === 'error'
                            ? 'bg-zim-red'
                            : alert.type === 'warning'
                              ? 'bg-zim-yellow'
                              : 'bg-zim-green'
                        }`}
                      />
                      <div className="flex-1">
                        <p className="text-sm text-zim-black">
                          {alert.message}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {alert.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="shadow-card mt-6 print:hidden">
              <CardHeader>
                <CardTitle className="text-zim-black">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/admin/applications/pending">
                  <Button className="w-full bg-zim-green hover:bg-zim-green/90 text-white">
                    Review Pending Applications
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={handlePrint}
                >
                  Generate Daily Report
                </Button>
                <Button
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={() => router.push('/admin/staff')}
                >
                  Manage Staff Accounts
                </Button>
                <Button
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={() => router.push('/admin/system-config')}
                >
                  System Configuration
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
