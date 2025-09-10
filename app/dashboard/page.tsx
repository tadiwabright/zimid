'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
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
import { CitizenApplicationTracker } from '@/components/citizen-application-tracker';
import { CitizenQRDisplay } from '@/components/citizen-qr-display';
import { toast } from 'sonner';
import {
  FileText,
  Calendar,
  User,
  IdCard,
  Clock,
  CheckCircle,
  AlertCircle,
  PlusCircle,
  ArrowRight,
  Download,
  Shield,
  TrendingUp,
  Activity,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';

interface Application {
  id: string;
  application_type: string | null;
  type?: string;
  status: string;
  submitted_at: string;
  updated_at: string;
  appointment_date?: string;
  appointment_time?: string;
  progress?: number;
  next_step?: string;
}

interface Appointment {
  id: string;
  appointment_date: string;
  appointment_time: string;
  purpose: string;
  status: string;
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [applications, setApplications] = useState<Application[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user) {
      fetchData();
    }
  }, [session]);

  const fetchData = async () => {
    try {
      // Fetch applications
      const applicationsResponse = await fetch('/api/user/applications', {
        credentials: 'include',
      });

      if (applicationsResponse.ok) {
        const applicationsData = await applicationsResponse.json();
        setApplications(applicationsData.applications || []);
      } else if (applicationsResponse.status === 401) {
        toast.error('Session expired - Please login again');
        return;
      }

      // Fetch appointments
      const appointmentsResponse = await fetch('/api/user/appointments', {
        credentials: 'include',
      });

      if (appointmentsResponse.ok) {
        const appointmentsData = await appointmentsResponse.json();
        setAppointments(appointmentsData.appointments || []);
      } else if (appointmentsResponse.status === 401) {
        toast.error('Session expired - Please login again');
        return;
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
      case 'completed':
      case 'confirmed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'pending':
      case 'in_review':
      case 'processing':
        return <Clock className="h-4 w-4 text-amber-600" />;
      case 'rejected':
      case 'cancelled':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'approved':
      case 'completed':
      case 'confirmed':
        return 'default' as const;
      case 'pending':
      case 'in_review':
      case 'processing':
        return 'outline' as const;
      case 'rejected':
      case 'cancelled':
        return 'destructive' as const;
      default:
        return 'secondary' as const;
    }
  };

  const formatApplicationType = (type: string | null) => {
    if (!type) return 'eID Application';
    return type
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getStatusProgress = (status: string) => {
    switch (status) {
      case 'submitted':
        return 20;
      case 'under-review':
        return 40;
      case 'approved':
        return 60;
      case 'biometric-pending':
        return 80;
      case 'completed':
        return 100;
      default:
        return 0;
    }
  };

  const calculateOverallProgress = () => {
    if (applications.length === 0) return 0;

    const totalProgress = applications.reduce((sum, app) => {
      return sum + (app.progress || getStatusProgress(app.status));
    }, 0);

    return Math.round(totalProgress / applications.length);
  };

  if (!session?.user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  if (session.user.role !== 'citizen') {
    return (
      <div className="text-center py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
        <p className="text-gray-600">This dashboard is for citizens only.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header with Gradient */}
      <div
        className="relative overflow-hidden rounded-2xl bg-zim-green p-8 text-white shadow-4xl hover-lift"
        style={{ backgroundColor: '#007854' }}
      >
        <div className="absolute right-0 top-0 -mt-8 -mr-8 h-40 w-40 rounded-full bg-white/5 float"></div>
        <div
          className="absolute right-12 top-12 h-20 w-20 rounded-full bg-white/3 float"
          style={{ animationDelay: '2s' }}
        ></div>
        <div className="absolute right-4 bottom-4 h-12 w-12 rounded-full bg-zim-yellow/20 pulse-slow"></div>
        <div className="relative z-10">
          <div className="flex items-start justify-between">
            <div className="space-y-3 reveal-up revealed">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white/10 rounded-xl backdrop-blur-sm">
                  <Shield className="h-7 w-7 text-zim-yellow" />
                </div>
                <span
                  className="text-sm font-semibold tracking-wide"
                  style={{ color: '#FFC72C' }}
                >
                  ZIMBABWE eID PORTAL
                </span>
              </div>
              <h1
                className="text-4xl font-bold text-shadow-md"
                style={{ color: '#ffffff' }}
              >
                Welcome back, {session.user.name}!
              </h1>
              <p
                className="text-lg leading-relaxed"
                style={{ color: 'rgba(255, 255, 255, 0.9)' }}
              >
                Manage your digital identity with ease and security
              </p>
            </div>
            <div
              className="hidden sm:flex items-center space-x-4 reveal-up revealed"
              style={{ animationDelay: '0.2s' }}
            >
              <div className="text-right">
                <p
                  className="text-sm uppercase tracking-wide"
                  style={{ color: 'rgba(255, 255, 255, 0.7)' }}
                >
                  Citizen Portal
                </p>
                <p
                  className="text-lg font-semibold"
                  style={{ color: '#ffffff' }}
                >
                  {session.user.email}
                </p>
                <div className="mt-1 flex items-center justify-end space-x-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-xs" style={{ color: '#4ade80' }}>
                    Active
                  </span>
                </div>
              </div>
              <div className="h-16 w-16 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm shadow-lg">
                <User className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>

          {/* Quick Stats Bar */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="glass p-5 rounded-2xl hover:bg-white/15 transition-all duration-300 hover-lift">
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className="text-sm font-medium"
                    style={{ color: 'rgba(255, 255, 255, 0.8)' }}
                  >
                    Total Applications
                  </p>
                  <p
                    className="text-3xl font-bold mt-1"
                    style={{ color: '#ffffff' }}
                  >
                    {applications.length}
                  </p>
                  <p
                    className="text-xs mt-1"
                    style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                  >
                    All time submissions
                  </p>
                </div>
                <div className="p-3 bg-zim-yellow/20 rounded-xl">
                  <FileText className="h-8 w-8" style={{ color: '#FFC72C' }} />
                </div>
              </div>
            </div>
            <div
              className="glass p-5 rounded-2xl hover:bg-white/15 transition-all duration-300 hover-lift"
              style={{ animationDelay: '0.1s' }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className="text-sm font-medium"
                    style={{ color: 'rgba(255, 255, 255, 0.8)' }}
                  >
                    Completed
                  </p>
                  <p
                    className="text-3xl font-bold mt-1"
                    style={{ color: '#ffffff' }}
                  >
                    {
                      applications.filter(
                        (app) =>
                          app.status === 'approved' ||
                          app.status === 'completed'
                      ).length
                    }
                  </p>
                  <p
                    className="text-xs mt-1"
                    style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                  >
                    Successfully processed
                  </p>
                </div>
                <div className="p-3 bg-green-400/20 rounded-xl">
                  <CheckCircle
                    className="h-8 w-8"
                    style={{ color: '#4ade80' }}
                  />
                </div>
              </div>
            </div>
            <div
              className="glass p-5 rounded-2xl hover:bg-white/15 transition-all duration-300 hover-lift"
              style={{ animationDelay: '0.2s' }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p
                    className="text-sm font-medium"
                    style={{ color: 'rgba(255, 255, 255, 0.8)' }}
                  >
                    Next Appointment
                  </p>
                  <p
                    className="text-2xl font-bold mt-1"
                    style={{ color: '#ffffff' }}
                  >
                    {appointments.length > 0 ? 'Scheduled' : 'None'}
                  </p>
                  <p
                    className="text-xs mt-1"
                    style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                  >
                    {appointments.length > 0
                      ? 'Upcoming visit'
                      : 'Book your appointment'}
                  </p>
                </div>
                <div className="p-3 bg-blue-400/20 rounded-xl">
                  <Calendar className="h-8 w-8" style={{ color: '#60a5fa' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Sidebar - Quick Actions & Status */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Actions */}
          <Card className="card-modern shadow-elegant border-0">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-3">
                <div className="h-3 w-3 bg-zim-green rounded-full animate-pulse"></div>
                <span className="text-gradient-primary">Quick Actions</span>
              </CardTitle>
              <CardDescription className="text-gray-600">
                Most common tasks at your fingertips
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                className="w-full justify-start bg-gradient-to-r from-zim-green to-zim-green/80 hover:from-zim-green/90 hover:to-zim-green/70 text-white border-0 shadow-lg btn-modern hover-lift"
                onClick={() =>
                  (window.location.href = '/dashboard/applications/new')
                }
              >
                <PlusCircle className="h-5 w-5 mr-3" />
                <span className="flex-1 text-left">New Application</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start border-zim-green/30 hover:bg-zim-green/10 hover:border-zim-green/50 transition-all duration-300"
                onClick={() =>
                  (window.location.href = '/dashboard/appointments/book')
                }
              >
                <Calendar className="h-5 w-5 mr-3 text-zim-green" />
                <span className="flex-1 text-left">Book Appointment</span>
                <ArrowRight className="h-4 w-4 text-zim-green transition-transform group-hover:translate-x-1" />
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start border-zim-green/30 hover:bg-zim-green/10 hover:border-zim-green/50 transition-all duration-300"
                onClick={() => (window.location.href = '/dashboard/digital-id')}
              >
                <IdCard className="h-5 w-5 mr-3 text-zim-green" />
                <span className="flex-1 text-left">View Digital ID</span>
                <ArrowRight className="h-4 w-4 text-zim-green transition-transform group-hover:translate-x-1" />
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start border-zim-green/30 hover:bg-zim-green/10 hover:border-zim-green/50 transition-all duration-300"
                onClick={() => (window.location.href = '/dashboard/profile')}
              >
                <User className="h-5 w-5 mr-3 text-zim-green" />
                <span className="flex-1 text-left">Update Profile</span>
                <ArrowRight className="h-4 w-4 text-zim-green transition-transform group-hover:translate-x-1" />
              </Button>
            </CardContent>
          </Card>

          {/* Application Progress */}
          <Card className="card-modern shadow-elegant border-0">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-zim-green" />
                <span className="text-gradient-primary">
                  Application Progress
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 font-medium">
                    Average Progress
                  </span>
                  <span className="font-bold text-zim-green">
                    {calculateOverallProgress()}%
                  </span>
                </div>
                <div className="relative">
                  <Progress
                    value={calculateOverallProgress()}
                    className="h-3 bg-gray-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-zim-green to-green-400 h-3 rounded-full opacity-20 animate-pulse"></div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100/80 rounded-xl border border-blue-200/60 hover-lift">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <FileText className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-2xl font-bold text-blue-700">
                    {applications.length}
                  </p>
                  <p className="text-xs text-blue-600 font-medium">
                    Total Applications
                  </p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-amber-50 to-amber-100/80 rounded-xl border border-amber-200/60 hover-lift">
                  <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Clock className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-2xl font-bold text-amber-700">
                    {
                      applications.filter(
                        (app) =>
                          app.status === 'submitted' ||
                          app.status === 'under-review'
                      ).length
                    }
                  </p>
                  <p className="text-xs text-amber-600 font-medium">
                    In Progress
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Support Card */}
          <Card className="card-modern shadow-elegant border-0 bg-gradient-to-br from-blue-50/80 to-blue-100/60">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-2 text-blue-900">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Shield className="h-5 w-5 text-blue-600" />
                </div>
                <span>Need Help?</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-blue-800/90 leading-relaxed">
                Our dedicated support team is here to assist you with any
                questions about your applications and services.
              </p>
              <div className="space-y-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start bg-white/90 border-blue-200/80 text-blue-800 hover:bg-blue-50 hover:border-blue-300 transition-all duration-300"
                >
                  <Phone className="h-4 w-4 mr-3" />
                  <span className="flex-1 text-left">Call Support</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start bg-white/90 border-blue-200/80 text-blue-800 hover:bg-blue-50 hover:border-blue-300 transition-all duration-300"
                >
                  <Mail className="h-4 w-4 mr-3" />
                  <span className="flex-1 text-left">Email Support</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Content - Applications & Appointments */}
        <div className="lg:col-span-8 space-y-6">
          {/* Recent Applications */}
          <Card className="card-modern shadow-elegant border-0">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle className="flex items-center space-x-3">
                  <div className="p-2 bg-zim-green/10 rounded-lg">
                    <FileText className="h-5 w-5 text-zim-green" />
                  </div>
                  <span className="text-gradient-primary">
                    Recent Applications
                  </span>
                </CardTitle>
                <CardDescription className="mt-1">
                  Latest updates on your applications
                </CardDescription>
              </div>
              {applications.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-zim-green hover:bg-zim-green/10 transition-all duration-300"
                  onClick={() =>
                    (window.location.href = '/dashboard/applications')
                  }
                >
                  View All
                  <ArrowRight className="h-4 w-4 ml-1 transition-transform group-hover:translate-x-1" />
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {applications.length === 0 ? (
                <div className="text-center py-16">
                  <div className="mx-auto h-24 w-24 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center mb-6 float">
                    <FileText className="h-12 w-12 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    No applications yet
                  </h3>
                  <p className="text-gray-500 mb-8 max-w-sm mx-auto leading-relaxed">
                    Start your digital identity journey by submitting your first
                    application for a Zimbabwe eID
                  </p>
                  <Button
                    className="bg-gradient-to-r from-zim-green to-zim-green/80 text-white hover:shadow-lg btn-modern"
                    onClick={() =>
                      (window.location.href = '/dashboard/applications/new')
                    }
                  >
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Create First Application
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.slice(0, 5).map((app, index) => (
                    <div
                      key={app.id}
                      className="group flex items-center justify-between p-5 border border-gray-100/80 rounded-2xl bg-gradient-to-r from-white/90 to-white/60 hover:from-white hover:to-white/90 hover:shadow-xl transition-all duration-300 hover:scale-[1.02] hover-lift"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="flex items-start space-x-4">
                        <div className="bg-gradient-to-br from-zim-green to-zim-green/80 p-3 rounded-xl shadow-md group-hover:shadow-lg transition-shadow">
                          <FileText className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 group-hover:text-zim-green transition-colors text-lg">
                            {formatApplicationType(
                              app.application_type || app.type
                            )}
                          </h4>
                          <p className="text-sm text-gray-500 mt-1 flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            Submitted:{' '}
                            {new Date(app.submitted_at).toLocaleDateString(
                              'en-GB',
                              {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              }
                            )}
                          </p>
                          <p className="text-xs text-gray-400 mt-1 flex items-center">
                            <Shield className="h-3 w-3 mr-1" />
                            ID: {app.id.slice(0, 8)}...
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge
                          variant={getStatusVariant(app.status)}
                          className="flex items-center space-x-1 px-3 py-1"
                        >
                          {getStatusIcon(app.status)}
                          <span>
                            {app.status.charAt(0).toUpperCase() +
                              app.status.slice(1)}
                          </span>
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Upcoming Appointments */}
          <Card className="card-modern shadow-elegant border-0">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <Calendar className="h-5 w-5 text-blue-600" />
                  </div>
                  <span className="text-gradient-secondary">
                    Upcoming Appointments
                  </span>
                </CardTitle>
                <CardDescription className="mt-1">
                  Your scheduled visits and meetings
                </CardDescription>
              </div>
              {appointments.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-blue-600 hover:bg-blue-50 transition-all duration-300"
                  onClick={() =>
                    (window.location.href = '/dashboard/appointments')
                  }
                >
                  View All
                  <ArrowRight className="h-4 w-4 ml-1 transition-transform group-hover:translate-x-1" />
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {appointments.length === 0 ? (
                <div className="text-center py-16">
                  <div className="mx-auto h-24 w-24 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center mb-6 float">
                    <Calendar className="h-12 w-12 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    No appointments scheduled
                  </h3>
                  <p className="text-gray-500 mb-8 max-w-sm mx-auto leading-relaxed">
                    Book an appointment for biometrics capture or ID collection
                    at your nearest office
                  </p>
                  <Button
                    variant="outline"
                    className="border-blue-500 text-blue-600 hover:bg-blue-500 hover:text-white transition-all duration-300"
                    onClick={() =>
                      (window.location.href = '/dashboard/appointments/book')
                    }
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Book First Appointment
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {appointments.slice(0, 3).map((apt, index) => (
                    <div
                      key={apt.id}
                      className="group flex items-center justify-between p-5 border border-gray-100/80 rounded-2xl bg-gradient-to-r from-white/90 to-white/60 hover:from-white hover:to-white/90 hover:shadow-xl transition-all duration-300 hover-lift"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="flex items-start space-x-4">
                        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-xl shadow-md group-hover:shadow-lg transition-shadow">
                          <Calendar className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 capitalize group-hover:text-blue-600 transition-colors text-lg">
                            {apt.purpose}
                          </h4>
                          <p className="text-sm text-gray-500 mt-1 flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            {new Date(apt.appointment_date).toLocaleDateString(
                              'en-GB',
                              {
                                weekday: 'long',
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              }
                            )}{' '}
                            at {apt.appointment_time}
                          </p>
                          <p className="text-xs text-gray-400 mt-1 flex items-center">
                            <MapPin className="h-3 w-3 mr-1" />
                            Regional Office - Harare
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={getStatusVariant(apt.status)}
                        className="px-3 py-1"
                      >
                        {apt.status.charAt(0).toUpperCase() +
                          apt.status.slice(1)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* QR Code Display */}
          <div className="rounded-2xl overflow-hidden shadow-elegant bg-white/90 backdrop-blur-sm">
            <CitizenQRDisplay />
          </div>

          {/* Application Tracker */}
          <div className="rounded-2xl overflow-hidden shadow-elegant bg-white/90 backdrop-blur-sm">
            <CitizenApplicationTracker />
          </div>
        </div>
      </div>
    </div>
  );
}
