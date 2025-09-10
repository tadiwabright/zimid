'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  User,
  Calendar,
  MapPin,
  Phone,
  Mail,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Download,
  Edit,
} from 'lucide-react';
import { toast } from 'sonner';

interface ApplicationDetail {
  id: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  type: string;
  status: string;
  personalInfo: {
    firstName: string;
    lastName: string;
    gender: string;
    dateOfBirth: string;
    placeOfBirth: string;
    nationality: string;
    currentAddress: string;
  };
  documents: {
    birthCertificate?: string;
    proofOfResidence?: string;
    previousId?: string;
    policeReport?: string;
  };
  submittedAt: string;
  updatedAt: string;
  office: string;
}

export default function ApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [application, setApplication] = useState<ApplicationDetail | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const response = await fetch(`/api/admin/applications/${params.id}`);
        if (response.ok) {
          const data = await response.json();
          setApplication(data);
        } else {
          // Fallback data for demo
          setApplication({
            id: params.id as string,
            user: {
              firstName: 'John',
              lastName: 'Mukamuri',
              email: 'john.mukamuri@email.com',
              phone: '+263 77 123 4567',
            },
            type: 'first-time',
            status: 'approved',
            personalInfo: {
              firstName: 'John',
              lastName: 'Mukamuri',
              gender: 'Male',
              dateOfBirth: '1990-05-15',
              placeOfBirth: 'Harare',
              nationality: 'Zimbabwean',
              currentAddress: '123 Main Street, Harare',
            },
            documents: {
              birthCertificate: 'birth-cert-001.pdf',
              proofOfResidence: 'proof-residence-001.pdf',
            },
            submittedAt: '2024-01-15T10:30:00Z',
            updatedAt: '2024-01-16T14:45:00Z',
            office: 'Harare Central',
          });
        }
      } catch (error) {
        console.error('Error fetching application:', error);
        toast.error('Failed to load application details');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchApplication();
    }
  }, [params.id]);

  const handleStatusUpdate = async (newStatus: string) => {
    setUpdating(true);
    try {
      const response = await fetch(
        `/api/admin/applications/${params.id}/status`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (response.ok) {
        setApplication((prev) =>
          prev ? { ...prev, status: newStatus } : null
        );
        toast.success(`Application ${newStatus.toLowerCase()} successfully`);
      } else {
        toast.error('Failed to update application status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update application status');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'pending':
      case 'submitted':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'pending':
      case 'submitted':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <FileText className="w-12 h-12 text-zim-green mb-4" />
          <p className="text-zim-black">Loading application...</p>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-6 max-w-md bg-red-50 text-red-600 rounded-lg">
          <h3 className="font-bold text-lg mb-2">Application Not Found</h3>
          <Button onClick={() => router.back()} variant="outline">
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.back()}
            className="flex items-center"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-zim-black">
              Application {application.id}
            </h1>
            <p className="text-gray-600">
              {application.user.firstName} {application.user.lastName}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {getStatusIcon(application.status)}
          <Badge className={getStatusColor(application.status)}>
            {application.status}
          </Badge>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="w-5 h-5 mr-2" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Full Name
                  </label>
                  <p className="text-zim-black">
                    {application.personalInfo.firstName}{' '}
                    {application.personalInfo.lastName}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Gender
                  </label>
                  <p className="text-zim-black">
                    {application.personalInfo.gender}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Date of Birth
                  </label>
                  <p className="text-zim-black">
                    {new Date(
                      application.personalInfo.dateOfBirth
                    ).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Place of Birth
                  </label>
                  <p className="text-zim-black">
                    {application.personalInfo.placeOfBirth}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Nationality
                  </label>
                  <p className="text-zim-black">
                    {application.personalInfo.nationality}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Current Address
                  </label>
                  <p className="text-zim-black">
                    {application.personalInfo.currentAddress}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Phone className="w-5 h-5 mr-2" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <Mail className="w-4 h-4 text-gray-500" />
                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      Email
                    </label>
                    <p className="text-zim-black">{application.user.email}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="w-4 h-4 text-gray-500" />
                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      Phone
                    </label>
                    <p className="text-zim-black">{application.user.phone}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Documents */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Submitted Documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(application.documents).map(
                  ([docType, filename]) =>
                    filename && (
                      <div
                        key={docType}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <FileText className="w-4 h-4 text-gray-500" />
                          <div>
                            <p className="font-medium capitalize">
                              {docType.replace(/([A-Z])/g, ' $1').trim()}
                            </p>
                            <p className="text-sm text-gray-500">{filename}</p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    )
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Application Status */}
          <Card>
            <CardHeader>
              <CardTitle>Application Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  {getStatusIcon(application.status)}
                </div>
                <Badge className={getStatusColor(application.status)}>
                  {application.status}
                </Badge>
              </div>

              <Separator />

              <div className="space-y-2">
                <Button
                  onClick={() => handleStatusUpdate('approved')}
                  disabled={updating || application.status === 'approved'}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  Approve Application
                </Button>
                <Button
                  onClick={() => handleStatusUpdate('rejected')}
                  disabled={updating || application.status === 'rejected'}
                  variant="destructive"
                  className="w-full"
                >
                  Reject Application
                </Button>
                <Button
                  onClick={() => handleStatusUpdate('completed')}
                  disabled={updating || application.status === 'completed'}
                  className="w-full bg-zim-green hover:bg-zim-green/90"
                >
                  Mark as Completed
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Application Details */}
          <Card>
            <CardHeader>
              <CardTitle>Application Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Application Type:</span>
                  <span className="font-medium capitalize">
                    {application.type}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Submitted:</span>
                  <span className="font-medium">
                    {new Date(application.submittedAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Last Updated:</span>
                  <span className="font-medium">
                    {new Date(application.updatedAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Office:</span>
                  <span className="font-medium flex items-center">
                    <MapPin className="w-3 h-3 mr-1" />
                    {application.office}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full">
                <Edit className="w-4 h-4 mr-2" />
                Edit Application
              </Button>
              <Button variant="outline" className="w-full">
                <Download className="w-4 h-4 mr-2" />
                Generate Report
              </Button>
              <Button variant="outline" className="w-full">
                <Calendar className="w-4 h-4 mr-2" />
                Schedule Appointment
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
