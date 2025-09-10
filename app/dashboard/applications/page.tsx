'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  FileText,
  Calendar,
  Download,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye,
  Plus,
} from 'lucide-react';
import Link from 'next/link';

export default function ApplicationsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [applications, setApplications] = useState<any[]>([]);
  const [loadingApplications, setLoadingApplications] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    const fetchApplications = async () => {
      if (!user) return;

      try {
        setLoadingApplications(true);
        const response = await fetch('/api/applications');

        if (!response.ok) {
          throw new Error('Failed to fetch applications');
        }

        const data = await response.json();

        // Transform database data to match UI expectations
        const transformedApplications = data.applications.map((app: any) => ({
          id: app.id,
          type: formatApplicationType(app.type),
          status: formatApplicationStatus(app.status),
          progress: getProgressFromStatus(app.status),
          submittedDate: app.submitted_at,
          nextStep: getNextStepFromStatus(app.status),
          estimatedCompletion: getEstimatedCompletion(
            app.submitted_at,
            app.status
          ),
          digitalIdGenerated: app.digital_id_generated,
        }));

        setApplications(transformedApplications);
      } catch (error) {
        console.error('Error fetching applications:', error);
        toast({
          title: 'Error',
          description: 'Failed to load applications. Please try again.',
          variant: 'destructive',
        });
      } finally {
        setLoadingApplications(false);
      }
    };

    fetchApplications();
  }, [user, toast]);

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

  const getProgressFromStatus = (status: string) => {
    const progressMap: { [key: string]: number } = {
      submitted: 25,
      'under-review': 50,
      approved: 75,
      completed: 100,
      rejected: 0,
    };
    return progressMap[status] || 25;
  };

  const getNextStepFromStatus = (status: string) => {
    const nextStepMap: { [key: string]: string } = {
      submitted: 'Document Review',
      'under-review': 'Biometric Appointment',
      approved: 'Biometric Collection',
      completed: 'Ready for Collection',
      rejected: 'Application Rejected',
    };
    return nextStepMap[status] || 'Pending Review';
  };

  const getEstimatedCompletion = (submittedDate: string, status: string) => {
    const submitted = new Date(submittedDate);
    const daysToAdd =
      status === 'completed'
        ? 0
        : status === 'approved'
          ? 7
          : status === 'under-review'
            ? 14
            : 21;

    const estimated = new Date(submitted);
    estimated.setDate(estimated.getDate() + daysToAdd);
    return estimated.toISOString().split('T')[0];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Under Review':
        return 'bg-zim-yellow text-zim-black';
      case 'Approved':
        return 'bg-zim-green text-white';
      case 'Completed':
        return 'bg-zim-black text-white';
      case 'Rejected':
        return 'bg-zim-red text-white';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Under Review':
        return <Clock className="w-4 h-4" />;
      case 'Approved':
        return <CheckCircle className="w-4 h-4" />;
      case 'Completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'Rejected':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  if (loading || loadingApplications) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-zim-green mx-auto mb-4"></div>
          <p className="text-gray-600">Loading applications...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zim-black">
              My Applications
            </h1>
            <p className="text-gray-600">
              Track the status of your ID applications
            </p>
          </div>
          <Link href="/dashboard/apply">
            <Button className="bg-zim-green hover:bg-zim-green/90 text-white">
              <Plus className="w-4 h-4 mr-2" />
              New Application
            </Button>
          </Link>
        </div>

        {/* Applications List */}
        <div className="space-y-4">
          {applications.length > 0 ? (
            applications.map((application) => (
              <Card
                key={application.id}
                className="shadow-card hover:shadow-elegant transition-shadow"
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-zim-green/10 rounded-lg flex items-center justify-center">
                        <FileText className="w-6 h-6 text-zim-green" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-zim-black">
                          {application.type}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Application ID: {application.id}
                        </p>
                        <p className="text-sm text-gray-500">
                          Submitted:{' '}
                          {new Date(
                            application.submittedDate
                          ).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge
                      className={`${getStatusColor(application.status)} flex items-center space-x-1`}
                    >
                      {getStatusIcon(application.status)}
                      <span>{application.status}</span>
                    </Badge>
                  </div>

                  <div className="space-y-4">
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

                    {/* Details Grid */}
                    <div className="grid md:grid-cols-2 gap-4">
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
                          Estimated Completion
                        </p>
                        <p className="text-sm text-gray-600 flex items-center">
                          <Clock className="w-4 h-4 mr-2 text-zim-yellow" />
                          {new Date(
                            application.estimatedCompletion
                          ).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="flex space-x-2">
                        <Link href={`/dashboard/applications/${application.id}`}>
                          <Button
                            size="sm"
                            variant="outline"
                            className="bg-transparent"
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View Details
                          </Button>
                        </Link>
                        {application.status === 'Approved' && (
                          <Link href="/dashboard/appointments">
                            <Button
                              size="sm"
                              className="bg-zim-green hover:bg-zim-green/90 text-white"
                            >
                              <Calendar className="w-4 h-4 mr-1" />
                              Book Appointment
                            </Button>
                          </Link>
                        )}
                        {application.status === 'Completed' && (
                          <Link href="/dashboard/digital-id">
                            <Button
                              size="sm"
                              className="bg-zim-black hover:bg-zim-black/90 text-white"
                            >
                              <Download className="w-4 h-4 mr-1" />
                              Download Digital ID
                            </Button>
                          </Link>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">
                          Last updated: 2 hours ago
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="shadow-card">
              <CardContent className="p-12 text-center">
                <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No Applications Found
                </h3>
                <p className="text-gray-600 mb-6">
                  You haven't submitted any ID applications yet. Start your
                  first application to begin the process.
                </p>
                <Link href="/dashboard/apply">
                  <Button className="bg-zim-green hover:bg-zim-green/90 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Start Your First Application
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Help Section */}
        <Card className="shadow-card bg-blue-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-blue-900 mb-2">Need Help?</h3>
                <p className="text-sm text-blue-800 mb-4">
                  If you have questions about your application status or need
                  assistance, our support team is here to help.
                </p>
                <div className="flex space-x-3">
                  <Link href="/help">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-blue-300 text-blue-700 hover:bg-blue-100 bg-transparent"
                    >
                      Contact Support
                    </Button>
                  </Link>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-blue-300 text-blue-700 hover:bg-blue-100 bg-transparent"
                  >
                    Track by Phone
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
