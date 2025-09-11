'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import {
  FileText,
  Calendar,
  Download,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  User,
  MapPin,
  Phone,
  Mail,
  Building,
  Calendar as CalendarIcon,
  Clock as ClockIcon,
} from 'lucide-react';

interface ApplicationDetails {
  id: string;
  type: string;
  status: string;
  personalInfo: any;
  selectedOffice: string;
  submittedAt: string;
  updatedAt: string;
  digitalIdGenerated: boolean;
  appointment: {
    date: string;
    time: string;
    notes: string;
  } | null;
  timeline: Array<{
    action: string;
    details: string;
    performed_at: string;
    performed_by: string;
  }>;
  nextStep: string;
  estimatedCompletion: string;
  progress: number;
}

export default function ApplicationDetailsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const [application, setApplication] = useState<ApplicationDetails | null>(null);
  const [loadingApplication, setLoadingApplication] = useState(true);

  const applicationId = params.id as string;

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    const fetchApplicationDetails = async () => {
      if (!user || !applicationId) {
        console.log('Frontend: Missing user or applicationId', { user: !!user, applicationId });
        return;
      }

      // Add a small delay to ensure user is fully loaded
      await new Promise(resolve => setTimeout(resolve, 100));

      try {
        console.log('Frontend: Fetching application details for ID:', applicationId);
        setLoadingApplication(true);

        // Use the established user endpoint to avoid auth/session mismatches
        const response = await fetch(
          `/api/user/application-status?applicationId=${applicationId}`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
            credentials: 'include',
          }
        );

        console.log('Frontend: API response status:', response.status);

        if (!response.ok) {
          if (response.status === 401) {
            router.push('/auth/login');
            return;
          }
          if (response.status === 404) {
            toast({
              title: 'Application Not Found',
              description: 'The requested application could not be found.',
              variant: 'destructive',
            });
            router.push('/dashboard/applications');
            return;
          }
          throw new Error('Failed to fetch application details');
        }

        const payload = await response.json();
        const app = payload.application;
        if (!app) {
          throw new Error('Invalid response');
        }

        // Transform API response into the view model this page expects
        const transformed: ApplicationDetails = {
          id: app.id,
          type: app.type || app.application_type || 'eID Application',
          status: app.status,
          personalInfo: typeof app.personal_info === 'string'
            ? (() => { try { return JSON.parse(app.personal_info); } catch { return {}; } })()
            : app.personal_info || {},
          selectedOffice: app.selected_office || 'N/A',
          submittedAt: app.submitted_at,
          updatedAt: app.updated_at,
          digitalIdGenerated: Boolean(app.digital_id_generated),
          appointment: app.appointment_date
            ? {
                date: app.appointment_date,
                time: app.appointment_time || '',
                notes: app.appointment_status || '',
              }
            : null,
          timeline: (app.timeline || []) as any,
          nextStep:
            app.next_step ||
            (app.status === 'approved'
              ? 'Biometric Collection'
              : app.status === 'under-review'
              ? 'Biometric Appointment'
              : app.status === 'completed'
              ? 'Ready for Collection'
              : 'Document Review'),
          estimatedCompletion: app.estimated_completion || app.updated_at,
          progress:
            app.progress ??
            (app.status === 'submitted'
              ? 25
              : app.status === 'under-review'
              ? 50
              : app.status === 'approved'
              ? 75
              : app.status === 'completed'
              ? 100
              : 0),
        };

        setApplication(transformed);
      } catch (error) {
        console.error('Error fetching application details:', error);
        toast({
          title: 'Error',
          description: 'Failed to load application details. Please try again.',
          variant: 'destructive',
        });
        router.push('/dashboard/applications');
      } finally {
        setLoadingApplication(false);
      }
    };

    fetchApplicationDetails();
  }, [user, applicationId, toast, router]);

  const formatApplicationType = (type: string | null) => {
    if (!type) return 'eID Application';
    const typeMap: { [key: string]: string } = {
      'first-time': 'First-Time ID',
      renewal: 'ID Renewal',
      replacement: 'Lost ID Replacement',
      damaged: 'Damaged ID Replacement',
    };
    return typeMap[type] || type;
  };

  const formatApplicationStatus = (status: string) => {
    const statusMap: { [key: string]: string } = {
      submitted: 'Under Review',
      'under-review': 'Under Review',
      approved: 'Approved',
      completed: 'Completed',
      rejected: 'Rejected',
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted':
      case 'under-review':
        return 'bg-zim-yellow text-zim-black';
      case 'approved':
        return 'bg-zim-green text-white';
      case 'completed':
        return 'bg-zim-black text-white';
      case 'rejected':
        return 'bg-zim-red text-white';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'submitted':
      case 'under-review':
        return <Clock className="w-4 h-4" />;
      case 'approved':
        return <CheckCircle className="w-4 h-4" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'rejected':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateString: string, timeString?: string) => {
    const date = new Date(dateString);
    const time = timeString ? new Date(`2000-01-01T${timeString}`) : null;

    let formatted = date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    if (time) {
      formatted += ` at ${time.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
    }

    return formatted;
  };

  if (loading || loadingApplication) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-zim-green mx-auto mb-4"></div>
          <p className="text-gray-600">Loading application details...</p>
          <p className="text-sm text-gray-500 mt-2">Application ID: {applicationId}</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-gray-600">Please log in to view application details.</p>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-gray-600">Application not found or failed to load.</p>
          <p className="text-sm text-gray-500 mt-2">Application ID: {applicationId}</p>
          <Button 
            onClick={() => router.push('/dashboard/applications')}
            className="mt-4"
          >
            Back to Applications
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/applications">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Applications
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-zim-black">
              Application Details
            </h1>
            <p className="text-gray-600">
              Application ID: {application.id}
            </p>
          </div>
        </div>
        <Badge
          className={`${getStatusColor(application.status)} flex items-center space-x-1`}
        >
          {getStatusIcon(application.status)}
          <span>{formatApplicationStatus(application.status)}</span>
        </Badge>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Application Overview */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-zim-green" />
                <span>Application Overview</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Progress Bar */}
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="font-medium text-zim-black">
                    Application Progress
                  </span>
                  <span className="text-gray-600">
                    {application.progress}%
                  </span>
                </div>
                <Progress value={application.progress} className="h-2" />
              </div>

              {/* Application Info */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-zim-black mb-1">
                    Application Type
                  </p>
                  <p className="text-sm text-gray-600">
                    {formatApplicationType(application.type)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-zim-black mb-1">
                    Next Step
                  </p>
                  <p className="text-sm text-gray-600 flex items-center">
                    <Calendar className="w-4 h-4 mr-2 text-zim-green" />
                    {application.nextStep}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-zim-black mb-1">
                    Submitted Date
                  </p>
                  <p className="text-sm text-gray-600 flex items-center">
                    <Clock className="w-4 h-4 mr-2 text-zim-yellow" />
                    {formatDate(application.submittedAt)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-zim-black mb-1">
                    Estimated Completion
                  </p>
                  <p className="text-sm text-gray-600 flex items-center">
                    <Clock className="w-4 h-4 mr-2 text-zim-yellow" />
                    {formatDate(application.estimatedCompletion)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Personal Information */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="w-5 h-5 text-zim-green" />
                <span>Personal Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-zim-black mb-1">
                    Full Name
                  </p>
                  <p className="text-sm text-gray-600">
                    {application.personalInfo?.firstName} {application.personalInfo?.middleName} {application.personalInfo?.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-zim-black mb-1">
                    Gender
                  </p>
                  <p className="text-sm text-gray-600">
                    {application.personalInfo?.gender}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-zim-black mb-1">
                    Date of Birth
                  </p>
                  <p className="text-sm text-gray-600">
                    {application.personalInfo?.dateOfBirth ? formatDate(application.personalInfo.dateOfBirth) : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-zim-black mb-1">
                    Nationality
                  </p>
                  <p className="text-sm text-gray-600">
                    {application.personalInfo?.nationality || 'N/A'}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm font-medium text-zim-black mb-1">
                    Email
                  </p>
                  <p className="text-sm text-gray-600 flex items-center">
                    <Mail className="w-4 h-4 mr-2 text-zim-green" />
                    {application.personalInfo?.email}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm font-medium text-zim-black mb-1">
                    Phone Number
                  </p>
                  <p className="text-sm text-gray-600 flex items-center">
                    <Phone className="w-4 h-4 mr-2 text-zim-green" />
                    {application.personalInfo?.phoneNumber}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm font-medium text-zim-black mb-1">
                    Current Address
                  </p>
                  <p className="text-sm text-gray-600 flex items-start">
                    <MapPin className="w-4 h-4 mr-2 text-zim-green mt-0.5" />
                    {application.personalInfo?.currentAddress}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-zim-green" />
                <span>Application Timeline</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {application.timeline.map((entry, index) => (
                  <div key={index} className="flex space-x-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 bg-zim-green rounded-full"></div>
                      {index < application.timeline.length - 1 && (
                        <div className="w-0.5 h-8 bg-gray-200 mt-2"></div>
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <h4 className="font-medium text-zim-black">
                        {entry.action}
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">
                        {entry.details}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        {formatDateTime(entry.performed_at)} by {entry.performed_by}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Selected Office */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Building className="w-5 h-5 text-zim-green" />
                <span>Selected Office</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                {application.selectedOffice}
              </p>
            </CardContent>
          </Card>

          {/* Appointment Details */}
          {application.appointment && (
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <CalendarIcon className="w-5 h-5 text-zim-green" />
                  <span>Appointment Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-zim-black mb-1">
                    Date & Time
                  </p>
                  <p className="text-sm text-gray-600 flex items-center">
                    <CalendarIcon className="w-4 h-4 mr-2 text-zim-green" />
                    {formatDateTime(application.appointment.date, application.appointment.time)}
                  </p>
                </div>
                {application.appointment.notes && (
                  <div>
                    <p className="text-sm font-medium text-zim-black mb-1">
                      Notes
                    </p>
                    <p className="text-sm text-gray-600">
                      {application.appointment.notes}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {application.status === 'approved' && (
                <Link href="/dashboard/appointments" className="block">
                  <Button className="w-full bg-zim-green hover:bg-zim-green/90 text-white">
                    <Calendar className="w-4 h-4 mr-2" />
                    Book Appointment
                  </Button>
                </Link>
              )}
              {application.status === 'completed' && (
                <Link href="/dashboard/digital-id" className="block">
                  <Button className="w-full bg-zim-black hover:bg-zim-black/90 text-white">
                    <Download className="w-4 h-4 mr-2" />
                    Download Digital ID
                  </Button>
                </Link>
              )}
              <Link href="/dashboard/applications" className="block">
                <Button variant="outline" className="w-full">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Applications
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
