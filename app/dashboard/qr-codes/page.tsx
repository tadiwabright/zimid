'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import {
  QrCode,
  Download,
  Share2,
  Clock,
  Shield,
  RefreshCw,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

interface GeneratedQR {
  id: string;
  qrCodeUrl: string;
  qrData: Record<string, unknown>;
  purpose: string;
  expiresAt: string;
  isActive: boolean;
  createdAt: string;
}

export default function CitizenQRPage() {
  const { data: session } = useSession();
  const [purpose, setPurpose] = useState<string>('');
  const [customPurpose, setCustomPurpose] = useState<string>('');
  const [expiryMinutes, setExpiryMinutes] = useState<number>(15);
  const [generatedQR, setGeneratedQR] = useState<GeneratedQR | null>(null);
  const [qrHistory, setQRHistory] = useState<GeneratedQR[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const purposeOptions = [
    { value: 'banking', label: 'Banking Transaction' },
    { value: 'voting', label: 'Voting Verification' },
    { value: 'government', label: 'Government Service' },
    { value: 'police', label: 'Police Check' },
    { value: 'healthcare', label: 'Healthcare Access' },
    { value: 'employment', label: 'Employment Verification' },
    { value: 'education', label: 'Education Service' },
    { value: 'travel', label: 'Travel Document' },
    { value: 'other', label: 'Other (specify)' },
  ];

  useEffect(() => {
    if (session?.user) {
      fetchQRHistory();
    }
  }, [session]);

  const fetchQRHistory = async () => {
    try {
      const response = await fetch('/api/citizen/qr-codes');

      if (response.ok) {
        const data = await response.json();
        setQRHistory(data.qrCodes || []);
      } else {
        console.error('Failed to fetch QR history');
      }
    } catch (error) {
      console.error('Error fetching QR history:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const generateQRCode = async () => {
    if (!purpose) {
      toast.error('Please select a purpose for the QR code');
      return;
    }

    if (purpose === 'other' && !customPurpose.trim()) {
      toast.error('Please specify the purpose');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/citizen/qr-codes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          purpose: purpose === 'other' ? customPurpose : purpose,
          expiryMinutes,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setGeneratedQR(data.qrCode);
        toast.success('QR code generated successfully!');
        fetchQRHistory(); // Refresh history
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to generate QR code');
      }
    } catch (error) {
      console.error('Error generating QR code:', error);
      toast.error('Failed to generate QR code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const downloadQRCode = async (qrCodeUrl: string, purpose: string) => {
    try {
      // Create a canvas to ensure we get a proper PNG
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const htmlImg = new window.Image(); // Use window.Image to avoid conflict with Next.js Image

      // Set canvas size
      canvas.width = 512;
      canvas.height = 512;

      htmlImg.onload = () => {
        // Fill with white background
        if (ctx) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Draw the QR code
          ctx.drawImage(htmlImg, 0, 0, canvas.width, canvas.height);

          // Convert to blob and download
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.download = `digital-id-qr-${purpose.replace(/[^a-zA-Z0-9]/g, '_')}-${new Date().toISOString().split('T')[0]}.png`;
                link.href = url;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
                toast.success('QR code downloaded successfully!');
              }
            },
            'image/png',
            1.0
          );
        }
      };

      htmlImg.crossOrigin = 'anonymous';
      htmlImg.src = qrCodeUrl;
    } catch (downloadError) {
      console.error('Download error:', downloadError);
      toast.error('Failed to download QR code. Please try again.');
    }
  };

  const shareQRCode = async (qrCodeUrl: string) => {
    if (navigator.share) {
      try {
        // Convert data URL to blob for sharing
        const response = await fetch(qrCodeUrl);
        const blob = await response.blob();
        const file = new File([blob], 'digital-id-qr.png', {
          type: 'image/png',
        });

        await navigator.share({
          title: 'My Digital ID QR Code',
          text: 'Here is my digital ID QR code for verification',
          files: [file],
        });
      } catch {
        // Fallback to copying URL
        await navigator.clipboard.writeText(qrCodeUrl);
        toast.success('QR code URL copied to clipboard');
      }
    } else {
      // Fallback to copying URL
      await navigator.clipboard.writeText(qrCodeUrl);
      toast.success('QR code URL copied to clipboard');
    }
  };

  const resetForm = () => {
    setPurpose('');
    setCustomPurpose('');
    setExpiryMinutes(15);
    setGeneratedQR(null);
  };

  const isExpired = (expiresAt: string) => {
    return new Date(expiresAt) < new Date();
  };

  if (!session?.user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">
              Authentication Required
            </h2>
            <p className="text-gray-600">Please log in to generate QR codes.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gradient-primary mb-2">
          My Digital ID QR Codes
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Generate secure QR codes for identity verification. Each code is
          time-limited and can be used by authorized staff to verify your
          digital identity.
        </p>
      </div>

      {/* QR Code Generator */}
      <Card className="card-modern shadow-elegant border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-zim-green" />
            Generate New QR Code
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="purpose">Purpose</Label>
              <Select value={purpose} onValueChange={setPurpose}>
                <SelectTrigger>
                  <SelectValue placeholder="Select verification purpose" />
                </SelectTrigger>
                <SelectContent>
                  {purposeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="expiry">Valid for (minutes)</Label>
              <Select
                value={expiryMinutes.toString()}
                onValueChange={(value) => setExpiryMinutes(parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 minutes</SelectItem>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                  <SelectItem value="120">2 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {purpose === 'other' && (
            <div>
              <Label htmlFor="customPurpose">Specify Purpose</Label>
              <Textarea
                id="customPurpose"
                placeholder="Please describe the purpose for this QR code"
                value={customPurpose}
                onChange={(e) => setCustomPurpose(e.target.value)}
                rows={3}
              />
            </div>
          )}

          <div className="flex gap-2">
            <Button
              onClick={generateQRCode}
              disabled={loading || !purpose}
              className="flex-1 bg-zim-green hover:bg-zim-green/90"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <QrCode className="h-4 w-4 mr-2" />
                  Generate QR Code
                </>
              )}
            </Button>
            <Button variant="outline" onClick={resetForm}>
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Generated QR Code Display */}
      {generatedQR && (
        <Card className="card-modern shadow-elegant border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Your QR Code
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="inline-block p-6 bg-white rounded-xl shadow-lg">
                <Image
                  src={generatedQR.qrCodeUrl}
                  alt="Generated QR Code"
                  width={192}
                  height={192}
                  className="mx-auto"
                  unoptimized
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <strong>Purpose:</strong> {generatedQR.purpose}
              </div>
              <div>
                <strong>Valid Until:</strong>{' '}
                {new Date(generatedQR.expiresAt).toLocaleString()}
              </div>
              <div className="md:col-span-2">
                <Badge
                  className={
                    generatedQR.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }
                >
                  {generatedQR.isActive ? 'Active' : 'Expired'}
                </Badge>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() =>
                  downloadQRCode(generatedQR.qrCodeUrl, generatedQR.purpose)
                }
                className="flex-1"
                variant="outline"
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
              <Button
                onClick={() => shareQRCode(generatedQR.qrCodeUrl)}
                className="flex-1"
                variant="outline"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* QR Code History */}
      <Card className="card-modern shadow-elegant border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-zim-green" />
            QR Code History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loadingHistory ? (
            <div className="text-center py-8">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-zim-green" />
              <p className="text-gray-500">Loading QR code history...</p>
            </div>
          ) : qrHistory.length > 0 ? (
            <div className="space-y-4">
              {qrHistory.map((qr) => (
                <div
                  key={qr.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center gap-4">
                    <Image
                      src={qr.qrCodeUrl}
                      alt="QR Code"
                      width={48}
                      height={48}
                      className="rounded border"
                      unoptimized
                    />
                    <div>
                      <p className="font-medium">{qr.purpose}</p>
                      <p className="text-sm text-gray-500">
                        Created: {new Date(qr.createdAt).toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500">
                        Expires: {new Date(qr.expiresAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      className={
                        qr.isActive && !isExpired(qr.expiresAt)
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }
                    >
                      {qr.isActive && !isExpired(qr.expiresAt)
                        ? 'Active'
                        : 'Expired'}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => downloadQRCode(qr.qrCodeUrl, qr.purpose)}
                    >
                      <Download className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <QrCode className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-500">No QR codes generated yet.</p>
              <p className="text-sm text-gray-400 mt-2">
                Generate your first QR code above to get started.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Security Notice */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <Shield className="h-5 w-5" />
            Security Information
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-blue-800 space-y-2">
          <p>
            • QR codes are time-limited for your security and automatically
            expire
          </p>
          <p>• Each QR code can only be used once for verification</p>
          <p>• Only authorized staff can scan and verify your QR codes</p>
          <p>• All verification attempts are logged for security purposes</p>
          <p>• Never share your QR code with unauthorized individuals</p>
        </CardContent>
      </Card>
    </div>
  );
}
