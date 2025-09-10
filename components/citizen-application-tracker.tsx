'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface Application {
  id: string;
  application_type: string | null;
  type?: string;
  status: string;
  submitted_at: string;
  updated_at: string;
  appointment_date?: string;
  appointment_time?: string;
  staff_notes?: string;
}

interface ApplicationDetail extends Application {
  notes?: string;
  documents_required?: string[];
  documents_submitted?: string[];
  timeline: TimelineEntry[];
}

interface TimelineEntry {
  action: string;
  details: string;
  performed_at: string;
  performed_by: string;
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  in_review: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-800',
};

const statusLabels: Record<string, string> = {
  pending: 'Pending Review',
  approved: 'Approved',
  rejected: 'Rejected',
  in_review: 'Under Review',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export function CitizenApplicationTracker() {
  const { data: session } = useSession();
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedApplication, setSelectedApplication] =
    useState<ApplicationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAppId, setSelectedAppId] = useState<string>('');

  useEffect(() => {
    if (session?.user) {
      fetchApplications();
    }
  }, [session]);

  const fetchApplications = async () => {
    try {
      const response = await fetch('/api/user/application-status', {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setApplications(data.applications || []);
      } else {
        toast.error('Failed to fetch applications');
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast.error('Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  const fetchApplicationDetails = async (applicationId: string) => {
    try {
      const response = await fetch(
        `/api/user/application-status?applicationId=${applicationId}`,
        {
          credentials: 'include',
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSelectedApplication(data.application);
        setSelectedAppId(applicationId);
      } else {
        toast.error('Failed to fetch application details');
      }
    } catch (error) {
      console.error('Error fetching application details:', error);
      toast.error('Failed to fetch application details');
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

  if (!session?.user || session.user.role !== 'citizen') {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-gray-500">
            Access denied. Citizens only.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-500">Loading applications...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>My Applications</CardTitle>
          <CardDescription>
            Track the status of your eID applications and appointments
          </CardDescription>
        </CardHeader>
        <CardContent>
          {applications.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No applications found</p>
              <p className="text-sm text-gray-400 mt-2">
                You haven't submitted any applications yet
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedAppId === app.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => fetchApplicationDetails(app.id)}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-medium capitalize">
                          {app.application_type?.replace('_', ' ') ||
                            app.type?.replace('_', ' ') ||
                            'eID'}{' '}
                          Application
                        </h3>
                        <Badge
                          className={
                            statusColors[app.status] ||
                            'bg-gray-100 text-gray-800'
                          }
                        >
                          {statusLabels[app.status] || app.status}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                        <div>
                          <strong>Submitted:</strong>{' '}
                          {formatDate(app.submitted_at)}
                        </div>
                        <div>
                          <strong>Last Updated:</strong>{' '}
                          {formatDate(app.updated_at)}
                        </div>
                        {app.appointment_date && (
                          <div>
                            <strong>Appointment:</strong>{' '}
                            {formatDateTime(
                              app.appointment_date,
                              app.appointment_time
                            )}
                          </div>
                        )}
                      </div>

                      {app.staff_notes && (
                        <div className="mt-2 p-2 bg-gray-100 rounded text-sm">
                          <strong>Staff Notes:</strong> {app.staff_notes}
                        </div>
                      )}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        fetchApplicationDetails(app.id);
                      }}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {selectedApplication && (
        <Card>
          <CardHeader>
            <CardTitle>Application Details</CardTitle>
            <CardDescription>
              Detailed information about your{' '}
              {selectedApplication.application_type?.replace('_', ' ') ||
                selectedApplication.type?.replace('_', ' ') ||
                'eID'}{' '}
              application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Application Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <strong>Application Type:</strong>
                <p className="capitalize">
                  {selectedApplication.application_type?.replace('_', ' ') ||
                    selectedApplication.type?.replace('_', ' ') ||
                    'eID Application'}
                </p>
              </div>
              <div>
                <strong>Status:</strong>
                <Badge
                  className={
                    statusColors[selectedApplication.status] ||
                    'bg-gray-100 text-gray-800'
                  }
                >
                  {statusLabels[selectedApplication.status] ||
                    selectedApplication.status}
                </Badge>
              </div>
              <div>
                <strong>Submitted:</strong>
                <p>{formatDate(selectedApplication.submitted_at)}</p>
              </div>
              <div>
                <strong>Last Updated:</strong>
                <p>{formatDate(selectedApplication.updated_at)}</p>
              </div>
              {selectedApplication.appointment_date && (
                <div className="md:col-span-2">
                  <strong>Appointment:</strong>
                  <p>
                    {formatDateTime(
                      selectedApplication.appointment_date,
                      selectedApplication.appointment_time
                    )}
                  </p>
                </div>
              )}
            </div>

            {/* Documents */}
            {selectedApplication.documents_required && (
              <div>
                <h4 className="font-medium mb-2">Documents Required</h4>
                <div className="space-y-2">
                  {selectedApplication.documents_required.map((doc, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          selectedApplication.documents_submitted?.includes(doc)
                            ? 'bg-green-500'
                            : 'bg-red-500'
                        }`}
                      ></div>
                      <span
                        className={
                          selectedApplication.documents_submitted?.includes(doc)
                            ? 'text-green-700'
                            : 'text-red-700'
                        }
                      >
                        {doc}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Timeline */}
            <div>
              <h4 className="font-medium mb-2">Application Timeline</h4>
              <div className="space-y-3">
                {selectedApplication.timeline?.map((entry, index) => (
                  <div
                    key={index}
                    className="flex gap-3 p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <div className="font-medium">{entry.action}</div>
                      <div className="text-sm text-gray-600">
                        {entry.details}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {formatDateTime(entry.performed_at)} by{' '}
                        {entry.performed_by}
                      </div>
                    </div>
                  </div>
                ))}
                {(!selectedApplication.timeline ||
                  selectedApplication.timeline.length === 0) && (
                  <p className="text-gray-500 text-center py-4">
                    No timeline entries yet
                  </p>
                )}
              </div>
            </div>

            {/* Staff Notes */}
            {selectedApplication.staff_notes && (
              <div>
                <h4 className="font-medium mb-2">Staff Notes</h4>
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  {selectedApplication.staff_notes}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
