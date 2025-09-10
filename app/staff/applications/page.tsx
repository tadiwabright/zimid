'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Search,
  Filter,
  Download,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  FileText,
  Mail,
  Send,
} from 'lucide-react';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

type ApplicationStatus =
  | 'under-review'
  | 'approved'
  | 'rejected'
  | 'biometric-pending'
  | 'completed';
type ApplicationType = 'first-time' | 'renewal' | 'replacement';

interface Application {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  type: ApplicationType;
  status: ApplicationStatus;
  submittedAt: string;
  updatedAt: string;
  documents?: Record<string, string> | null;
  canGenerateDigitalId?: boolean;
}

export default function ApplicationsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { toast } = useToast();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>(
    'all'
  );
  const [typeFilter, setTypeFilter] = useState<ApplicationType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<ApplicationStatus | 'all'>(
    'all'
  );
  const [selectedApplication, setSelectedApplication] =
    useState<Application | null>(null);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');

  // Check authentication
  useEffect(() => {
    if (status === 'loading') return; // Still loading

    if (status === 'unauthenticated' || !session) {
      toast({
        title: 'Authentication Required',
        description: 'Please login to access staff applications',
        variant: 'destructive',
      });
      router.push('/auth/staff-login');
      return;
    }

    if (session.user.role === 'citizen') {
      toast({
        title: 'Access Denied',
        description: 'Staff permissions required',
        variant: 'destructive',
      });
      router.push('/');
      return;
    }
  }, [session, status, router, toast]);

  useEffect(() => {
    if (status !== 'authenticated' || !session) return;

    const fetchApplications = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch('/api/staff/applications', {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          if (response.status === 401) {
            toast({
              title: 'Session Expired',
              description: 'Please login again',
              variant: 'destructive',
            });
            router.push('/auth/staff-login');
            return;
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        if (!data.applications) {
          throw new Error('No applications data received');
        }

        // Normalize application data - API already returns correct format
        const normalizedApplications = data.applications.map(
          (app: Record<string, unknown>) => ({
            id: app.id as string,
            name: (app.name as string) || 'Unknown User',
            email: app.email as string,
            phone: app.phone as string,
            type: app.type as ApplicationType,
            status: app.status as ApplicationStatus,
            submittedAt: app.submittedAt as string,
            updatedAt: app.updatedAt as string,
            documents: app.documents as Record<string, string> | null,
            canGenerateDigitalId: app.canGenerateDigitalId as boolean,
          })
        );

        setApplications(normalizedApplications);
      } catch (error) {
        console.error('Failed to fetch applications:', error);
        setError('Failed to load applications. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [status, session, router, toast]);

  const formatPhoneNumber = (phone?: string | null) => {
    if (!phone) return null;
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('263') && cleaned.length === 12) {
      return `+${cleaned.substring(0, 3)} ${cleaned.substring(3, 5)} ${cleaned.substring(5, 8)} ${cleaned.substring(8)}`;
    }
    if (cleaned.startsWith('0') && cleaned.length === 10) {
      return `+263 ${cleaned.substring(1, 3)} ${cleaned.substring(3, 6)} ${cleaned.substring(6)}`;
    }
    return phone;
  };

  const handleStatusUpdate = async (
    applicationId: string,
    newStatus: ApplicationStatus
  ) => {
    const application = applications.find((app) => app.id === applicationId);
    if (!application) return;

    // Confirmation dialog with appropriate message based on status
    let confirmMessage = '';
    switch (newStatus) {
      case 'approved':
        confirmMessage = `Approve application for ${application.name}?\n\nThis will allow the applicant to proceed to biometric collection.`;
        break;
      case 'rejected':
        confirmMessage = `Reject application for ${application.name}?\n\nThe applicant will be notified and may need to resubmit.`;
        break;
      case 'biometric-pending':
        confirmMessage = `Schedule biometric collection for ${application.name}?\n\nThe applicant will be notified to visit the office.`;
        break;
      default:
        confirmMessage = `Change status to ${newStatus} for ${application.name}?`;
    }

    const confirmed = window.confirm(confirmMessage);
    if (!confirmed) return;

    try {
      const response = await fetch('/api/staff/applications', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          applicationId,
          status: newStatus,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      setApplications(
        applications.map((app) =>
          app.id === applicationId
            ? {
                ...app,
                status: newStatus,
                canGenerateDigitalId:
                  newStatus === 'approved' && !app.canGenerateDigitalId,
              }
            : app
        )
      );

      toast({
        title: 'Status Updated',
        description: `Application for ${application.name} changed to ${newStatus}`,
      });
    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update application status',
        variant: 'destructive',
      });
    }
  };

  const handleSendEmail = async (application: Application) => {
    if (!emailSubject || !emailMessage) {
      toast({
        title: 'Error',
        description: 'Please fill in both subject and message',
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await fetch('/api/staff/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          recipientEmail: application.email,
          recipientName: application.name,
          subject: emailSubject,
          message: emailMessage,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send email');
      }

      toast({
        title: 'Email Sent',
        description: `Email sent to ${application.name} (${application.email})`,
      });

      setEmailSubject('');
      setEmailMessage('');
      setSelectedApplication(null);
    } catch (error) {
      console.error('Error sending email:', error);
      toast({
        title: 'Error',
        description: 'Failed to send email',
        variant: 'destructive',
      });
    }
  };

  const handleExportReport = async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') {
        params.append('status', statusFilter);
      }
      params.append('format', 'csv');

      const response = await fetch(`/api/staff/applications/export?${params}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to export report');
      }

      // Create download link
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `applications-report-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: 'Export Successful',
        description: 'Applications report has been downloaded',
      });
    } catch (error) {
      console.error('Error exporting report:', error);
      toast({
        title: 'Export Error',
        description: 'Failed to export applications report',
        variant: 'destructive',
      });
    }
  };

  const handleViewDetails = async (applicationId: string) => {
    try {
      const response = await fetch(`/api/staff/applications/${applicationId}`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          errorData = {
            message: `HTTP ${response.status}: ${response.statusText}`,
            status: response.status,
          };
        }

        console.error('API Error Details:', {
          status: response.status,
          statusText: response.statusText,
          errorData,
          url: `/api/staff/applications/${applicationId}`,
        });

        if (response.status === 401) {
          toast({
            title: 'Authentication Error',
            description: 'Please login again to access this feature',
            variant: 'destructive',
          });
          return;
        }

        toast({
          title: 'Error',
          description:
            errorData.message ||
            `Failed to fetch application details (${response.status})`,
          variant: 'destructive',
        });
        return;
      }
      const data = await response.json();

      // Create a new window/tab to show details
      const detailsWindow = window.open(
        '',
        '_blank',
        'width=800,height=600,scrollbars=yes'
      );
      if (detailsWindow) {
        detailsWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>Application Details - ${data.application.name}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { background: #2F4F2F; color: white; padding: 20px; margin: -20px -20px 20px -20px; }
              .section { margin-bottom: 20px; padding: 15px; border: 1px solid #ddd; border-radius: 5px; }
              .field { margin: 10px 0; }
              .label { font-weight: bold; color: #333; }
              .value { margin-left: 10px; }
              .status { padding: 5px 10px; border-radius: 15px; color: white; display: inline-block; }
              .approved { background: #2F4F2F; }
              .under-review { background: #FFD700; color: black; }
              .rejected { background: #DC143C; }
              .completed { background: #000; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Application Details</h1>
              <p>Application ID: ${data.application.id}</p>
            </div>
            
            <div class="section">
              <h3>Basic Information</h3>
              <div class="field"><span class="label">Name:</span><span class="value">${data.application.name}</span></div>
              <div class="field"><span class="label">Email:</span><span class="value">${data.application.email || 'Not provided'}</span></div>
              <div class="field"><span class="label">Phone:</span><span class="value">${data.application.phone || 'Not provided'}</span></div>
              <div class="field"><span class="label">Application Type:</span><span class="value">${data.application.type}</span></div>
              <div class="field"><span class="label">Status:</span><span class="value"><span class="status ${data.application.status}">${data.application.status.replace('-', ' ').toUpperCase()}</span></span></div>
              <div class="field"><span class="label">Submitted:</span><span class="value">${data.application.submittedAt}</span></div>
              <div class="field"><span class="label">Last Updated:</span><span class="value">${data.application.updatedAt}</span></div>
            </div>

            <div class="section">
              <h3>Personal Information</h3>
              <div class="field"><span class="label">Date of Birth:</span><span class="value">${data.application.personalInfo.dateOfBirth}</span></div>
              <div class="field"><span class="label">Place of Birth:</span><span class="value">${data.application.personalInfo.placeOfBirth}</span></div>
              <div class="field"><span class="label">Gender:</span><span class="value">${data.application.personalInfo.gender}</span></div>
              <div class="field"><span class="label">Nationality:</span><span class="value">${data.application.personalInfo.nationality}</span></div>
              <div class="field"><span class="label">Address:</span><span class="value">${data.application.personalInfo.address}</span></div>
              <div class="field"><span class="label">City:</span><span class="value">${data.application.personalInfo.city}</span></div>
              <div class="field"><span class="label">Province:</span><span class="value">${data.application.personalInfo.province}</span></div>
              <div class="field"><span class="label">Postal Code:</span><span class="value">${data.application.personalInfo.postalCode}</span></div>
              <div class="field"><span class="label">Emergency Contact:</span><span class="value">${data.application.personalInfo.emergencyContact}</span></div>
              <div class="field"><span class="label">Emergency Phone:</span><span class="value">${data.application.personalInfo.emergencyPhone}</span></div>
            </div>

            ${
              data.application.staffNotes
                ? `
            <div class="section">
              <h3>Staff Notes</h3>
              <p>${data.application.staffNotes}</p>
            </div>
            `
                : ''
            }

            <div style="text-align: center; margin-top: 30px;">
              <button onclick="window.print()" style="padding: 10px 20px; background: #2F4F2F; color: white; border: none; border-radius: 5px; cursor: pointer;">Print</button>
              <button onclick="window.close()" style="padding: 10px 20px; background: #ccc; color: black; border: none; border-radius: 5px; cursor: pointer; margin-left: 10px;">Close</button>
            </div>
          </body>
          </html>
        `);
        detailsWindow.document.close();
      }
    } catch (error) {
      console.error('Error fetching application details:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch application details',
        variant: 'destructive',
      });
    }
  };

  const handleGenerateDigitalId = async (application: Application) => {
    // Confirmation dialog
    const confirmed = window.confirm(
      `Generate Digital ID for ${application.name}?\n\nThis action will:\n- Create a digital ID\n- Mark application as completed\n- Send notification to the applicant\n\nThis cannot be undone.`
    );

    if (!confirmed) return;

    try {
      const response = await fetch('/api/staff/generate-digital-id', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          applicationId: application.id,
          applicantName: application.name,
          applicantEmail: application.email,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate digital ID');
      }

      const result = await response.json();

      toast({
        title: 'Digital ID Generated',
        description: `Digital ID created for ${application.name}. ID Number: ${result.idNumber}`,
      });

      setApplications(
        applications.map((app) =>
          app.id === application.id
            ? { ...app, status: 'completed', canGenerateDigitalId: false }
            : app
        )
      );
    } catch (error) {
      console.error('Error generating digital ID:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate digital ID',
        variant: 'destructive',
      });
    }
  };

  const getStatusColor = (status: ApplicationStatus) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-zim-green text-white';
      case 'completed':
        return 'bg-zim-black text-white';
      case 'under-review':
        return 'bg-zim-yellow text-zim-black';
      case 'biometric-pending':
        return 'bg-zim-red text-white';
      case 'rejected':
        return 'bg-gray-500 text-white';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusDisplay = (status: ApplicationStatus) => {
    switch (status.toLowerCase()) {
      case 'under-review':
        return 'Under Review';
      case 'biometric-pending':
        return 'Biometric Pending';
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  const formatApplicationType = (type?: string) => {
    return type?.replace('-', ' ') || 'Application';
  };

  const filteredApplications = applications.filter((app) => {
    const appName = app.name?.toLowerCase() || '';
    const appId = app.id?.toLowerCase() || '';
    const search = searchTerm.toLowerCase();
    const statusMatch =
      statusFilter === 'all' || app.status?.toLowerCase() === statusFilter;

    return (appName.includes(search) || appId.includes(search)) && statusMatch;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-zim-green mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading applications...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-zim-red rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-lg font-medium text-zim-black mb-2">
            Error Loading Applications
          </h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button
            className="bg-zim-green hover:bg-zim-green/90 text-white"
            onClick={() => window.location.reload()}
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-zim-green rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-zim-black">
                  Application Management
                </h1>
                <p className="text-gray-600">
                  Review and process ID applications
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <Card className="mb-8 shadow-card">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name or application ID..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <Select
                value={statusFilter}
                onValueChange={(value) =>
                  setStatusFilter(value as ApplicationStatus | 'all')
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="under-review">Under Review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="biometric-pending">
                    Biometric Pending
                  </SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>

              <Button
                className="bg-zim-green hover:bg-zim-green/90 text-white"
                onClick={handleExportReport}
              >
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Applications List */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center text-zim-black">
              <FileText className="w-5 h-5 mr-2" />
              Applications ({filteredApplications.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredApplications.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">
                    No applications found matching your criteria.
                  </p>
                </div>
              ) : (
                filteredApplications.map((application) => (
                  <div key={application.id} className="border rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-4">
                          <div>
                            <h3 className="text-lg font-semibold text-zim-black">
                              {application.name}
                            </h3>
                            <p className="text-gray-600">
                              {formatApplicationType(application.type)}{' '}
                              Application
                            </p>
                            <p className="text-sm text-gray-500">
                              ID: {application.id}
                            </p>
                            <p className="text-sm text-gray-500">
                              Submitted: {application.submittedAt}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={getStatusColor(application.status)}>
                          {getStatusDisplay(application.status)}
                        </Badge>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm font-medium text-zim-black mb-1">
                          Contact Information
                        </p>
                        <p className="text-sm text-gray-600">
                          Email:{' '}
                          {application.email ? (
                            <a
                              href={`mailto:${application.email}`}
                              className="text-blue-600 hover:underline"
                            >
                              {application.email}
                            </a>
                          ) : (
                            <span className="text-red-500">Not provided</span>
                          )}
                        </p>
                        <p className="text-sm text-gray-600">
                          Phone:{' '}
                          {formatPhoneNumber(application.phone) ? (
                            <a
                              href={`tel:${formatPhoneNumber(application.phone)}`}
                              className="text-blue-600 hover:underline"
                            >
                              {formatPhoneNumber(application.phone)}
                            </a>
                          ) : (
                            <span className="text-red-500">Not provided</span>
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-zim-black mb-1">
                          Documents Submitted
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {application.documents ? (
                            <>
                              {application.documents.birthCertificate && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    window.open(
                                      application.documents?.birthCertificate,
                                      '_blank'
                                    )
                                  }
                                  className="text-xs h-8"
                                >
                                  <Eye className="w-3 h-3 mr-1" />
                                  Birth Certificate
                                </Button>
                              )}
                              {application.documents.proofOfResidence && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    window.open(
                                      application.documents?.proofOfResidence,
                                      '_blank'
                                    )
                                  }
                                  className="text-xs h-8"
                                >
                                  <Eye className="w-3 h-3 mr-1" />
                                  Proof of Residence
                                </Button>
                              )}
                              {!application.documents.birthCertificate &&
                                !application.documents.proofOfResidence && (
                                  <Badge
                                    variant="outline"
                                    className="text-xs text-gray-500 h-8"
                                  >
                                    No documents submitted
                                  </Badge>
                                )}
                            </>
                          ) : (
                            <Badge
                              variant="outline"
                              className="text-xs text-gray-500 h-8"
                            >
                              Document information not available
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="flex space-x-2">
                        {application.status === 'under-review' && (
                          <>
                            <Button
                              size="sm"
                              className="bg-zim-green hover:bg-zim-green/90 text-white"
                              onClick={() =>
                                handleStatusUpdate(application.id, 'approved')
                              }
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-zim-red text-zim-red hover:bg-zim-red hover:text-white bg-transparent"
                              onClick={() =>
                                handleStatusUpdate(application.id, 'rejected')
                              }
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          </>
                        )}
                        {application.status === 'approved' && (
                          <Button
                            size="sm"
                            className="bg-zim-yellow hover:bg-zim-yellow/90 text-zim-black"
                            onClick={() =>
                              handleStatusUpdate(
                                application.id,
                                'biometric-pending'
                              )
                            }
                          >
                            <Clock className="w-4 h-4 mr-1" />
                            Schedule Biometric
                          </Button>
                        )}
                        {application.canGenerateDigitalId && (
                          <Button
                            size="sm"
                            className="bg-zim-black hover:bg-zim-black/90 text-white"
                            onClick={() => handleGenerateDigitalId(application)}
                          >
                            <Download className="w-4 h-4 mr-1" />
                            Generate Digital ID
                          </Button>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="bg-transparent"
                          onClick={() => handleViewDetails(application.id)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View Details
                        </Button>

                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              className="bg-transparent"
                              onClick={() =>
                                setSelectedApplication(application)
                              }
                              disabled={!application.email}
                            >
                              <Mail className="w-4 h-4 mr-1" />
                              Send Email
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-md">
                            <DialogHeader>
                              <DialogTitle>
                                Send Email to {selectedApplication?.name}
                              </DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <label className="text-sm font-medium text-zim-black">
                                  Subject
                                </label>
                                <Input
                                  placeholder="Email subject"
                                  value={emailSubject}
                                  onChange={(e) =>
                                    setEmailSubject(e.target.value)
                                  }
                                />
                              </div>
                              <div>
                                <label className="text-sm font-medium text-zim-black">
                                  Message
                                </label>
                                <Textarea
                                  placeholder="Email message"
                                  rows={5}
                                  value={emailMessage}
                                  onChange={(e) =>
                                    setEmailMessage(e.target.value)
                                  }
                                />
                              </div>
                              <div className="flex space-x-2">
                                <Button
                                  className="flex-1 bg-zim-green hover:bg-zim-green/90 text-white"
                                  onClick={() =>
                                    selectedApplication &&
                                    handleSendEmail(selectedApplication)
                                  }
                                >
                                  <Send className="w-4 h-4 mr-2" />
                                  Send Email
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
