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
import {
  QrCode,
  Clock,
  Shield,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Download,
  Share2,
  Eye,
  Timer,
  User,
  Calendar,
} from 'lucide-react';

interface QRCodeSession {
  id: string;
  qr_data: {
    type: string;
    userId: string;
    digitalIdId: string;
    purpose: string;
    generatedBy: string;
    timestamp: number;
    expiresAt: number;
    signature: string;
  };
  purpose: string;
  generated_by: string;
  created_at: string;
  expires_at: string;
  used: boolean;
  qr_code_data_url?: string;
}

export function CitizenQRDisplay() {
  const { data: session } = useSession();
  const [qrSessions, setQrSessions] = useState<QRCodeSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    if (session?.user) {
      fetchQRSessions();

      // Update time every second for countdown
      const interval = setInterval(() => {
        setCurrentTime(new Date());
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [session]);

  const fetchQRSessions = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);

    try {
      const response = await fetch('/api/user/qr-sessions', {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setQrSessions(data.sessions || []);
        if (showRefresh) {
          toast.success('QR codes refreshed');
        }
      } else {
        toast.error('Failed to fetch QR codes');
      }
    } catch (error) {
      console.error('Error fetching QR sessions:', error);
      toast.error('Network error while fetching QR codes');
    } finally {
      setLoading(false);
      if (showRefresh) setRefreshing(false);
    }
  };

  const generateQRCodeDataURL = async (qrData: any) => {
    try {
      // This would normally be done server-side, but for display purposes
      // we can regenerate the QR code from the stored data
      const QRCode = await import('qrcode');
      return await QRCode.toDataURL(JSON.stringify(qrData), {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });
    } catch (error) {
      console.error('Error generating QR code:', error);
      return null;
    }
  };

  const getTimeRemaining = (expiresAt: string) => {
    const now = currentTime;
    const expires = new Date(expiresAt);
    const diff = expires.getTime() - now.getTime();

    if (diff <= 0)
      return { expired: true, text: 'Expired', color: 'text-red-600' };

    const minutes = Math.floor(diff / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    if (diff < 60000) {
      // Less than 1 minute
      return {
        expired: false,
        text: `${seconds}s`,
        color: 'text-red-600',
        urgent: true,
      };
    } else if (diff < 300000) {
      // Less than 5 minutes
      return {
        expired: false,
        text: `${minutes}m ${seconds}s`,
        color: 'text-yellow-600',
        urgent: true,
      };
    }

    return {
      expired: false,
      text: `${minutes}m ${seconds}s`,
      color: 'text-green-600',
      urgent: false,
    };
  };

  const downloadQRCode = async (session: QRCodeSession) => {
    try {
      const qrCodeUrl = await generateQRCodeDataURL(session.qr_data);
      if (qrCodeUrl) {
        const link = document.createElement('a');
        link.download = `my-qr-code-${session.purpose}-${Date.now()}.png`;
        link.href = qrCodeUrl;
        link.click();
        toast.success('QR Code downloaded');
      } else {
        toast.error('Failed to generate QR code for download');
      }
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download QR code');
    }
  };

  const shareQRCode = async (session: QRCodeSession) => {
    try {
      const qrCodeUrl = await generateQRCodeDataURL(session.qr_data);
      if (qrCodeUrl && navigator.share) {
        // Convert data URL to blob for sharing
        const response = await fetch(qrCodeUrl);
        const blob = await response.blob();
        const file = new File([blob], `qr-code-${session.purpose}.png`, {
          type: 'image/png',
        });

        await navigator.share({
          title: 'My Digital ID QR Code',
          text: `QR Code for ${session.purpose}`,
          files: [file],
        });
      } else {
        // Fallback to copying to clipboard
        if (qrCodeUrl) {
          await navigator.clipboard.writeText(qrCodeUrl);
          toast.success('QR Code data copied to clipboard');
        }
      }
    } catch (error) {
      console.error('Share error:', error);
      toast.error('Failed to share QR code');
    }
  };

  if (!session?.user || session.user.role !== 'citizen') {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center gap-2 text-gray-500">
            <Shield className="h-5 w-5" />
            <p>Access denied. Citizens only.</p>
          </div>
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
            <p className="mt-2 text-gray-500">Loading your QR codes...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <QrCode className="h-6 w-6" />
            My Digital ID QR Codes
          </CardTitle>
          <CardDescription className="text-blue-700">
            Your personal QR codes for identity verification. Show these to
            authorized personnel when requested.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Shield className="h-4 w-4 text-green-600" />
                <span className="text-green-600">Secure & Encrypted</span>
              </div>
              <div className="flex items-center gap-1">
                <Timer className="h-4 w-4 text-blue-600" />
                <span className="text-blue-600">Time-Limited</span>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchQRSessions(true)}
              disabled={refreshing}
            >
              {refreshing ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* QR Code Sessions */}
      <div className="grid gap-6">
        {qrSessions.map((qrSession) => {
          const timeRemaining = getTimeRemaining(qrSession.expires_at);
          const isActive = !timeRemaining.expired && !qrSession.used;

          return (
            <Card
              key={qrSession.id}
              className={`${
                isActive
                  ? 'border-green-200 bg-green-50'
                  : qrSession.used
                    ? 'border-blue-200 bg-blue-50'
                    : 'border-red-200 bg-red-50'
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    {isActive ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : qrSession.used ? (
                      <Eye className="h-5 w-5 text-blue-600" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-red-600" />
                    )}
                    QR Code for {qrSession.purpose.replace('_', ' ')}
                  </CardTitle>
                  <Badge
                    variant="secondary"
                    className={
                      isActive
                        ? 'bg-green-100 text-green-800 border-green-200'
                        : qrSession.used
                          ? 'bg-blue-100 text-blue-800 border-blue-200'
                          : 'bg-red-100 text-red-800 border-red-200'
                    }
                  >
                    {qrSession.used
                      ? 'Used'
                      : timeRemaining.expired
                        ? 'Expired'
                        : 'Active'}
                  </Badge>
                </div>
                <CardDescription>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Generated:{' '}
                      {new Date(qrSession.created_at).toLocaleString()}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {timeRemaining.expired
                        ? `Expired at: ${new Date(qrSession.expires_at).toLocaleString()}`
                        : `Expires: ${new Date(qrSession.expires_at).toLocaleString()}`}
                    </div>
                  </div>
                </CardDescription>
              </CardHeader>

              {isActive && (
                <CardContent>
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* QR Code Display */}
                    <div className="flex-shrink-0 flex justify-center">
                      <QRCodeRenderer qrData={qrSession.qr_data} />
                    </div>

                    {/* Details and Controls */}
                    <div className="flex-1 space-y-4">
                      {/* Time Remaining - Prominent Display */}
                      <Card
                        className={
                          timeRemaining.urgent
                            ? 'border-yellow-300 bg-yellow-50'
                            : 'border-green-300 bg-green-50'
                        }
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <Timer
                              className={`h-5 w-5 ${timeRemaining.color} ${timeRemaining.urgent ? 'animate-pulse' : ''}`}
                            />
                            <span
                              className={`text-lg font-bold ${timeRemaining.color}`}
                            >
                              {timeRemaining.text} remaining
                            </span>
                          </div>
                          {timeRemaining.urgent && (
                            <p className="text-center text-sm text-yellow-700 mt-1">
                              ⚠️ Use this QR code soon!
                            </p>
                          )}
                        </CardContent>
                      </Card>

                      {/* Usage Instructions */}
                      <div className="space-y-2">
                        <h4 className="font-medium flex items-center gap-2">
                          <User className="h-4 w-4" />
                          How to use this QR Code:
                        </h4>
                        <ul className="text-sm text-gray-600 space-y-1 ml-6">
                          <li>• Show this QR code to authorized staff</li>
                          <li>• Allow them to scan it with their device</li>
                          <li>• Your identity will be verified instantly</li>
                          <li>• The code can only be used once</li>
                        </ul>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-3">
                        <Button
                          onClick={() => downloadQRCode(qrSession)}
                          variant="outline"
                          className="flex items-center gap-2"
                        >
                          <Download className="h-4 w-4" />
                          Download
                        </Button>
                        <Button
                          onClick={() => shareQRCode(qrSession)}
                          variant="outline"
                          className="flex items-center gap-2"
                        >
                          <Share2 className="h-4 w-4" />
                          Share
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              )}

              {/* Inactive QR Code Summary */}
              {!isActive && (
                <CardContent>
                  <div className="text-center py-4">
                    <div className="text-gray-500 mb-2">
                      {qrSession.used
                        ? 'This QR code has been used for verification'
                        : 'This QR code has expired'}
                    </div>
                    <div className="text-sm text-gray-400">
                      Purpose: {qrSession.purpose.replace('_', ' ')} •
                      Generated:{' '}
                      {new Date(qrSession.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}

        {qrSessions.length === 0 && (
          <Card>
            <CardContent className="p-12">
              <div className="text-center">
                <QrCode className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No QR Codes Yet
                </h3>
                <p className="text-gray-500 mb-4">
                  You don't have any QR codes generated yet. Contact staff when
                  you need identity verification.
                </p>
                <div className="text-sm text-gray-400">
                  QR codes will appear here when generated by authorized staff
                  members.
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

// QR Code Renderer Component
function QRCodeRenderer({ qrData }: { qrData: any }) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);

  useEffect(() => {
    const generateQR = async () => {
      try {
        const QRCode = await import('qrcode');
        const url = await QRCode.toDataURL(JSON.stringify(qrData), {
          width: 250,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF',
          },
        });
        setQrCodeUrl(url);
      } catch (error) {
        console.error('Error generating QR code:', error);
      }
    };

    generateQR();
  }, [qrData]);

  if (!qrCodeUrl) {
    return (
      <div className="w-[250px] h-[250px] border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto text-gray-400 mb-2" />
          <div className="text-sm text-gray-500">Generating QR Code...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border-2 border-dashed border-gray-300">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={qrCodeUrl}
        alt="QR Code for Identity Verification"
        className="rounded"
      />
      <div className="text-center mt-2">
        <div className="text-xs text-gray-500">Digital ID Verification</div>
      </div>
    </div>
  );
}
