'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  AlertCircle,
  Calendar,
  Clock,
  FileText,
  RefreshCw,
  Users,
  CheckCircle,
  XCircle,
  Eye,
  Download,
  TrendingUp,
  BarChart3,
  QrCode,
} from 'lucide-react';
import { StaffQRGenerator } from '@/components/staff-qr-generator';
import { toast } from 'sonner';

interface Application {
  id: string;
  application_type?: string;
  type?: string;
  status: string;
  submittedAt: string;
  updatedAt: string;
  user_name?: string;
  name?: string;
  user_email?: string;
  email?: string;
  user_id: string;
  priority?: 'high' | 'medium' | 'low';
}

interface Appointment {
  id: string;
  appointment_date: string;
  appointment_time: string;
  purpose: string;
  status: string;
  user_name: string;
  user_email: string;
  user_id: string;
  application_id?: string;
}

interface DashboardStats {
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
  todayAppointments: number;
  pendingAppointments: number;
  completedToday: number;
  averageProcessingTime: number;
}

export default function StaffDashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  console.log('StaffDashboardPage render:', {
    status,
    session: !!session,
    user: session?.user?.id,
  });
  const [applications, setApplications] = useState<Application[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalApplications: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    rejectedApplications: 0,
    todayAppointments: 0,
    pendingAppointments: 0,
    completedToday: 0,
    averageProcessingTime: 0,
  });
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const calculateStats = useCallback(
    (apps: Application[], apts: Appointment[]): DashboardStats => {
      const today = new Date().toDateString();

      return {
        totalApplications: apps.length,
        pendingApplications: apps.filter(
          (app) =>
            app.status === 'pending' ||
            app.status === 'submitted' ||
            app.status === 'in_review'
        ).length,
        approvedApplications: apps.filter(
          (app) => app.status === 'approved' || app.status === 'completed'
        ).length,
        rejectedApplications: apps.filter((app) => app.status === 'rejected')
          .length,
        todayAppointments: apts.filter(
          (apt) => new Date(apt.appointment_date).toDateString() === today
        ).length,
        pendingAppointments: apts.filter(
          (apt) => apt.status === 'pending' || apt.status === 'confirmed'
        ).length,
        completedToday: apts.filter(
          (apt) =>
            apt.status === 'completed' &&
            new Date(apt.appointment_date).toDateString() === today
        ).length,
        averageProcessingTime: 0, // Calculate based on submittedAt and updatedAt
      };
    },
    []
  );

  const fetchData = useCallback(
    async (showRefreshing = false) => {
      try {
        if (showRefreshing) {
          setRefreshing(true);
        }

        console.log('Starting to fetch staff dashboard data...');

        const timeoutPromise = (ms: number) =>
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Request timeout')), ms)
          );

        // Fetch both APIs in parallel for better performance
        const [applicationsPromise, appointmentsPromise] = [
          fetch('/api/staff/applications', {
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
          }),
          fetch('/api/staff/appointments', {
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
          }),
        ];

        const [applicationsResponse, appointmentsResponse] = (await Promise.all(
          [
            Promise.race([applicationsPromise, timeoutPromise(10000)]),
            Promise.race([appointmentsPromise, timeoutPromise(10000)]),
          ]
        )) as Response[];

        let fetchedApplications: Application[] = [];
        let fetchedAppointments: Appointment[] = [];

        // Process applications response
        if (applicationsResponse.ok) {
          const applicationsData = await applicationsResponse.json();
          console.log(
            'Applications fetched:',
            applicationsData.count,
            'records'
          );
          fetchedApplications = applicationsData.applications || [];
          setApplications(fetchedApplications);
        } else {
          console.error(
            'Applications fetch failed:',
            applicationsResponse.status
          );
          if (applicationsResponse.status === 401) {
            toast.error('Session expired - Please login again');
            setTimeout(() => router.push('/auth/login'), 100);
            return;
          } else if (applicationsResponse.status === 403) {
            toast.error('Access denied - Staff permissions required');
            setTimeout(() => router.push('/dashboard'), 100);
            return;
          } else {
            toast.error('Failed to fetch applications');
          }
        }

        // Process appointments response
        if (appointmentsResponse.ok) {
          const appointmentsData = await appointmentsResponse.json();
          console.log(
            'Appointments fetched:',
            appointmentsData.count,
            'records'
          );
          fetchedAppointments = appointmentsData.appointments || [];
          setAppointments(fetchedAppointments);
        } else {
          console.error(
            'Appointments fetch failed:',
            appointmentsResponse.status
          );
          if (appointmentsResponse.status === 401) {
            toast.error('Session expired - Please login again');
            setTimeout(() => router.push('/auth/login'), 100);
            return;
          } else if (appointmentsResponse.status === 403) {
            toast.error('Access denied - Staff permissions required');
            setTimeout(() => router.push('/dashboard'), 100);
            return;
          } else {
            toast.error('Failed to fetch appointments');
          }
        }

        // Calculate and update stats
        const newStats = calculateStats(
          fetchedApplications,
          fetchedAppointments
        );
        setStats(newStats);
        setLastRefresh(new Date());

        if (showRefreshing) {
          toast.success('Dashboard data refreshed successfully');
        }

        console.log('Data fetching completed successfully');
      } catch (error: unknown) {
        console.error('Error fetching data:', error);
        const errorMessage =
          error instanceof Error ? error.message : 'Unknown error';

        if (errorMessage.includes('timeout')) {
          toast.error('Connection timeout - Retrying with simplified data...');
          // Set basic fallback data so the dashboard still shows something
          setApplications([]);
          setAppointments([]);
          setStats({
            totalApplications: 0,
            pendingApplications: 0,
            approvedApplications: 0,
            rejectedApplications: 0,
            todayAppointments: 0,
            pendingAppointments: 0,
            completedToday: 0,
            averageProcessingTime: 0,
          });
        } else {
          toast.error('Failed to fetch data - Please try refreshing the page');
        }
      } finally {
        setLoading(false);
        if (showRefreshing) {
          setRefreshing(false);
        }
      }
    },
    [router, calculateStats]
  );

  // Handle authentication and data fetching
  useEffect(() => {
    console.log('Staff Dashboard useEffect triggered:', {
      status,
      hasSession: !!session,
      hasUser: !!session?.user,
      userRole: session?.user?.role,
      userId: session?.user?.id,
    });

    if (session?.user) {
      console.log('User authenticated, fetching dashboard data...');
      fetchData(false);
    }
  }, [session, fetchData, status]);

  // Handle redirects in separate useEffect to avoid render issues
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
      return;
    }

    // Redirect non-staff users
    if (
      session?.user &&
      session.user.role !== 'staff' &&
      session.user.role !== 'admin'
    ) {
      console.log('Redirecting non-staff user to citizen dashboard');
      router.push('/dashboard');
      return;
    }
  }, [status, session?.user, router]);

  // Handle different session states
  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-500">Loading session...</p>
        </div>
      </div>
    );
  }

  // For debugging - show current session status
  if (process.env.NODE_ENV === 'development') {
    console.log('SESSION DEBUG:', {
      status,
      hasSession: !!session,
      sessionUser: session?.user,
      userRole: session?.user?.role,
      userEmail: session?.user?.email,
    });
  }

  if (status === 'unauthenticated') {
    return null; // Will redirect via useEffect
  }

  if (!session?.user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Session Issue
          </h2>
          <p className="text-gray-600 mb-4">
            Status: {status}, but no user data found.
          </p>
          <div className="space-y-2">
            <Button
              onClick={() => (window.location.href = '/auth/login')}
              className="w-full"
            >
              Login Again
            </Button>
            <Button
              variant="outline"
              onClick={() => (window.location.href = '/auth/test')}
              className="w-full"
            >
              Test Authentication
            </Button>
          </div>
          <div className="mt-4 p-3 bg-gray-100 rounded text-left text-xs">
            <strong>Debug:</strong>
            <br />
            Status: {status}
            <br />
            Session: {session ? 'exists' : 'missing'}
            <br />
            User: {session?.user ? 'exists' : 'missing'}
          </div>
        </div>
      </div>
    );
  }

  // Check role with more debugging
  const userRole = session.user.role?.toLowerCase();
  const isStaffUser = userRole === 'staff' || userRole === 'admin';

  console.log('ROLE CHECK:', {
    rawRole: session.user.role,
    normalizedRole: userRole,
    isStaffUser,
    userId: session.user.id,
    userEmail: session.user.email,
  });

  if (!isStaffUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertCircle className="h-12 w-12 text-orange-500 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-gray-900 mb-2">
            Role Issue Detected
          </h1>
          <p className="text-gray-600 mb-4">
            Your role is:{' '}
            <code className="bg-gray-100 px-2 py-1 rounded">
              {session.user.role || 'undefined'}
            </code>
          </p>
          <p className="text-sm text-gray-500 mb-4">
            Expected:{' '}
            <code className="bg-green-100 px-2 py-1 rounded">staff</code> or{' '}
            <code className="bg-green-100 px-2 py-1 rounded">admin</code>
          </p>

          <div className="space-y-2">
            <Button
              onClick={() =>
                (window.location.href = '/scripts/update-user-role.js')
              }
              className="w-full"
            >
              Fix My Role (Run Script Again)
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push('/dashboard')}
              className="w-full"
            >
              Citizen Dashboard
            </Button>
            <Button
              variant="ghost"
              onClick={() => (window.location.href = '/auth/test')}
              className="w-full text-xs"
            >
              Debug Authentication
            </Button>
          </div>

          <div className="mt-4 p-3 bg-gray-100 rounded text-left text-xs">
            <strong>Debug Info:</strong>
            <br />
            Email: {session.user.email}
            <br />
            Role: &quot;{session.user.role}&quot;
            <br />
            ID: {session.user.id}
            <br />
            Name: {session.user.name}
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-500">Loading dashboard...</p>
          <p className="mt-1 text-xs text-gray-400">
            If this takes too long, check the browser console for errors
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-4"
            onClick={() => {
              console.log('Manual refresh triggered');
              window.location.reload();
            }}
          >
            Force Refresh Page
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {session.user.firstName}!
          </h1>
          <p className="text-gray-600 mt-1">
            Staff Dashboard - Manage citizen applications and appointments
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchData(true)}
            disabled={loading || refreshing}
            className="flex items-center gap-2"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
            />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          <div className="text-sm text-gray-500">
            Last updated: {lastRefresh.toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-600 text-sm font-medium">
                  Total Applications
                </p>
                <p className="text-2xl font-bold text-blue-900">
                  {stats.totalApplications}
                </p>
              </div>
              <div className="h-12 w-12 bg-blue-500 rounded-lg flex items-center justify-center">
                <FileText className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-blue-500 mr-1" />
              <span className="text-blue-600">Active workload</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-600 text-sm font-medium">Approved</p>
                <p className="text-2xl font-bold text-green-900">
                  {stats.approvedApplications}
                </p>
              </div>
              <div className="h-12 w-12 bg-green-500 rounded-lg flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <Progress
                value={
                  stats.totalApplications > 0
                    ? (stats.approvedApplications / stats.totalApplications) *
                      100
                    : 0
                }
                className="flex-1 h-2"
              />
              <span className="text-green-600 ml-2">
                {stats.totalApplications > 0
                  ? Math.round(
                      (stats.approvedApplications / stats.totalApplications) *
                        100
                    )
                  : 0}
                %
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-600 text-sm font-medium">
                  Pending Review
                </p>
                <p className="text-2xl font-bold text-yellow-900">
                  {stats.pendingApplications}
                </p>
              </div>
              <div className="h-12 w-12 bg-yellow-500 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <AlertCircle className="h-4 w-4 text-yellow-500 mr-1" />
              <span className="text-yellow-600">Requires attention</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-600 text-sm font-medium">
                  Today&apos;s Appointments
                </p>
                <p className="text-2xl font-bold text-purple-900">
                  {stats.todayAppointments}
                </p>
              </div>
              <div className="h-12 w-12 bg-purple-500 rounded-lg flex items-center justify-center">
                <Calendar className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <Users className="h-4 w-4 text-purple-500 mr-1" />
              <span className="text-purple-600">Scheduled today</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Quick Actions
          </CardTitle>
          <CardDescription>
            Frequently used staff tools and shortcuts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Button
              variant="outline"
              onClick={() => router.push('/staff/applications')}
              className="flex items-center justify-start gap-3 h-16 p-4"
            >
              <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div className="text-left">
                <div className="font-medium">Review Applications</div>
                <div className="text-sm text-gray-500">
                  {stats.pendingApplications} pending
                </div>
              </div>
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push('/staff/appointments')}
              className="flex items-center justify-start gap-3 h-16 p-4"
            >
              <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Calendar className="h-5 w-5 text-purple-600" />
              </div>
              <div className="text-left">
                <div className="font-medium">Manage Appointments</div>
                <div className="text-sm text-gray-500">
                  {stats.todayAppointments} today
                </div>
              </div>
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push('/staff/qr-scanner')}
              className="flex items-center justify-start gap-3 h-16 p-4"
            >
              <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Eye className="h-5 w-5 text-green-600" />
              </div>
              <div className="text-left">
                <div className="font-medium">QR Code Scanner</div>
                <div className="text-sm text-gray-500">Verify documents</div>
              </div>
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push('/staff/qr-test')}
              className="flex items-center justify-start gap-3 h-16 p-4"
            >
              <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <QrCode className="h-5 w-5 text-blue-600" />
              </div>
              <div className="text-left">
                <div className="font-medium">QR Test Suite</div>
                <div className="text-sm text-gray-500">Test QR workflow</div>
              </div>
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push('/staff/analytics')}
              className="flex items-center justify-start gap-3 h-16 p-4"
            >
              <div className="h-10 w-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-orange-600" />
              </div>
              <div className="text-left">
                <div className="font-medium">View Analytics</div>
                <div className="text-sm text-gray-500">Performance data</div>
              </div>
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push('/admin/staff')}
              className="flex items-center justify-start gap-3 h-16 p-4"
            >
              <div className="h-10 w-10 bg-red-100 rounded-lg flex items-center justify-center">
                <Users className="h-5 w-5 text-red-600" />
              </div>
              <div className="text-left">
                <div className="font-medium">Staff Management</div>
                <div className="text-sm text-gray-500">Admin panel</div>
              </div>
            </Button>

            <Button
              variant="outline"
              onClick={() => window.open('/staff/reports', '_blank')}
              className="flex items-center justify-start gap-3 h-16 p-4"
            >
              <div className="h-10 w-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                <Download className="h-5 w-5 text-indigo-600" />
              </div>
              <div className="text-left">
                <div className="font-medium">Generate Reports</div>
                <div className="text-sm text-gray-500">Export data</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Work Overview with Tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div>
              <CardTitle className="text-lg">Recent Applications</CardTitle>
              <CardDescription>
                Latest submissions requiring review
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/staff/applications')}
              className="text-blue-600 hover:text-blue-800"
            >
              View All
            </Button>
          </CardHeader>
          <CardContent>
            {applications.length > 0 ? (
              <div className="space-y-3">
                {applications.slice(0, 4).map((app) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                          app.status === 'approved' ||
                          app.status === 'completed'
                            ? 'bg-green-100'
                            : app.status === 'rejected'
                              ? 'bg-red-100'
                              : 'bg-yellow-100'
                        }`}
                      >
                        {app.status === 'approved' ||
                        app.status === 'completed' ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : app.status === 'rejected' ? (
                          <XCircle className="h-5 w-5 text-red-600" />
                        ) : (
                          <Clock className="h-5 w-5 text-yellow-600" />
                        )}
                      </div>
                      <div>
                        <div className="font-medium capitalize text-sm">
                          {(app.application_type || app.type)?.replace(
                            '_',
                            ' '
                          ) || 'Application'}
                        </div>
                        <div className="text-xs text-gray-500">
                          {app.user_name || app.name || 'Unknown User'}
                        </div>
                        <div className="text-xs text-gray-400">
                          {app.submittedAt || 'Date not available'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge
                        variant="secondary"
                        className={
                          app.status === 'approved' ||
                          app.status === 'completed'
                            ? 'bg-green-100 text-green-800 border-green-200'
                            : app.status === 'rejected'
                              ? 'bg-red-100 text-red-800 border-red-200'
                              : 'bg-yellow-100 text-yellow-800 border-yellow-200'
                        }
                      >
                        {app.status?.charAt(0).toUpperCase() +
                          app.status?.slice(1)}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          router.push(`/staff/applications/${app.id}`)
                        }
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {applications.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                    <p>No applications found</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                <p>No applications to display</p>
                <p className="text-sm mt-1">
                  New applications will appear here
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Today's Appointments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div>
              <CardTitle className="text-lg">
                Today&apos;s Appointments
              </CardTitle>
              <CardDescription>
                Scheduled appointments for today
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/staff/appointments')}
              className="text-purple-600 hover:text-purple-800"
            >
              View All
            </Button>
          </CardHeader>
          <CardContent>
            {appointments.length > 0 ? (
              <div className="space-y-3">
                {appointments
                  .filter(
                    (apt) =>
                      new Date(apt.appointment_date).toDateString() ===
                      new Date().toDateString()
                  )
                  .slice(0, 4)
                  .map((apt) => (
                    <div
                      key={apt.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                            apt.status === 'confirmed'
                              ? 'bg-green-100'
                              : apt.status === 'completed'
                                ? 'bg-blue-100'
                                : 'bg-yellow-100'
                          }`}
                        >
                          {apt.status === 'confirmed' ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : apt.status === 'completed' ? (
                            <CheckCircle className="h-5 w-5 text-blue-600" />
                          ) : (
                            <Clock className="h-5 w-5 text-yellow-600" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-sm">
                            {apt.appointment_time}
                          </div>
                          <div className="text-xs text-gray-500">
                            {apt.user_name}
                          </div>
                          <div className="text-xs text-gray-400">
                            {apt.purpose}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge
                          variant="secondary"
                          className={
                            apt.status === 'confirmed'
                              ? 'bg-green-100 text-green-800 border-green-200'
                              : apt.status === 'completed'
                                ? 'bg-blue-100 text-blue-800 border-blue-200'
                                : 'bg-yellow-100 text-yellow-800 border-yellow-200'
                          }
                        >
                          {apt.status?.charAt(0).toUpperCase() +
                            apt.status?.slice(1)}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            router.push(`/staff/appointments/${apt.id}`)
                          }
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                {appointments.filter(
                  (apt) =>
                    new Date(apt.appointment_date).toDateString() ===
                    new Date().toDateString()
                ).length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Calendar className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                    <p>No appointments today</p>
                    <p className="text-sm mt-1">Your schedule is clear</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                <p>No appointments scheduled</p>
                <p className="text-sm mt-1">Appointments will appear here</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* QR Code Generator and Tools */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                QR Code Generator
              </CardTitle>
              <CardDescription>
                Generate QR codes for document verification and appointments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <StaffQRGenerator />
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Performance Summary</CardTitle>
            <CardDescription>Your work statistics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">
                Applications Processed
              </span>
              <span className="font-medium">{stats.approvedApplications}</span>
            </div>
            <Progress
              value={
                stats.totalApplications > 0
                  ? (stats.approvedApplications / stats.totalApplications) * 100
                  : 0
              }
              className="h-2"
            />

            <div className="flex justify-between items-center pt-2">
              <span className="text-sm text-gray-600">Pending Reviews</span>
              <span className="font-medium text-yellow-600">
                {stats.pendingApplications}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">
                Today&apos;s Appointments
              </span>
              <span className="font-medium text-purple-600">
                {stats.todayAppointments}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Completed Today</span>
              <span className="font-medium text-green-600">
                {stats.completedToday}
              </span>
            </div>

            <div className="pt-4 border-t">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => router.push('/staff/analytics')}
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                View Detailed Analytics
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
