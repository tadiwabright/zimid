'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import {
  QrCode,
  Download,
  Copy,
  RefreshCw,
  User,
  Calendar,
  Clock,
  Shield,
  CheckCircle,
  AlertCircle,
  Search,
  Printer,
  Share2,
  Eye,
  History,
  Timer,
  FileText,
  Users,
} from 'lucide-react';

interface Citizen {
  id: string;
  name: string;
  email: string;
  hasDigitalId: boolean;
}

interface QRCodeData {
  qrCode: string;
  qrData: {
    type: string;
    userId: string;
    digitalIdId: string;
    purpose: string;
    generatedBy: string;
    timestamp: number;
    expiresAt: number;
    signature: string;
  };
  citizen: Citizen;
  expiresAt: number;
}

interface QRHistoryItem {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  purpose: string;
  created_at: string;
  expires_at: string;
  used: boolean;
}

export function StaffQRGenerator() {
  const { data: session } = useSession();
  const [citizens, setCitizens] = useState<Citizen[]>([]);
  const [selectedCitizen, setSelectedCitizen] = useState<string>('');
  const [purpose, setPurpose] = useState<string>('');
  const [expiryMinutes, setExpiryMinutes] = useState<number>(5);
  const [generatedQR, setGeneratedQR] = useState<QRCodeData | null>(null);
  const [loading, setLoading] = useState(false);
  const [qrHistory, setQrHistory] = useState<QRHistoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<
    'idle' | 'downloading' | 'success'
  >('idle');

  useEffect(() => {
    fetchCitizens();
    fetchQRHistory();
  }, []);

  const fetchCitizens = async () => {
    try {
      const response = await fetch('/api/staff/citizens', {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setCitizens(data.citizens || []);
      } else {
        toast.error('Failed to fetch citizens');
      }
    } catch (error) {
      console.error('Error fetching citizens:', error);
      toast.error('Network error while fetching citizens');
    }
  };

  const fetchQRHistory = async (showRefresh = false) => {
    if (showRefresh) setIsRefreshing(true);

    try {
      const response = await fetch('/api/staff/generate-qr', {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setQrHistory(data.qrHistory || []);
        if (showRefresh) {
          toast.success('History refreshed');
        }
      } else {
        toast.error('Failed to fetch QR history');
      }
    } catch (error) {
      console.error('Error fetching QR history:', error);
      toast.error('Network error while fetching history');
    } finally {
      if (showRefresh) setIsRefreshing(false);
    }
  };

  const generateQRCode = async () => {
    if (!selectedCitizen || !purpose) {
      toast.error('Please select a citizen and specify purpose');
      return;
    }

    const selectedCitizenData = citizens.find((c) => c.id === selectedCitizen);
    if (selectedCitizenData && !selectedCitizenData.hasDigitalId) {
      toast.error('Selected citizen does not have an active digital ID');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/staff/generate-qr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          citizenId: selectedCitizen,
          purpose,
          expiryMinutes,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setGeneratedQR(data);
        toast.success('QR Code generated successfully!');

        // Refresh history after a small delay to ensure DB transaction is complete
        setTimeout(() => {
          fetchQRHistory(false);
        }, 500);
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to generate QR code');
      }
    } catch (error) {
      console.error('Error generating QR code:', error);
      toast.error('Failed to generate QR code');
    } finally {
      setLoading(false);
    }
  };

  const downloadQRCode = async () => {
    if (!generatedQR) return;

    setDownloadStatus('downloading');

    try {
      const link = document.createElement('a');
      link.download = `qr-code-${generatedQR.citizen.name.replace(/\s+/g, '-')}-${Date.now()}.png`;
      link.href = generatedQR.qrCode;
      link.click();

      setDownloadStatus('success');
      toast.success('QR Code downloaded successfully');

      // Reset download status after a delay
      setTimeout(() => setDownloadStatus('idle'), 2000);
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download QR code');
      setDownloadStatus('idle');
    }
  };

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${type} copied to clipboard`);
    } catch (error) {
      console.error('Copy error:', error);
      toast.error('Failed to copy to clipboard');
    }
  };

  const printQRCode = () => {
    if (!generatedQR) return;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>QR Code - ${generatedQR.citizen.name}</title>
            <style>
              body { font-family: Arial, sans-serif; text-align: center; padding: 20px; }
              .qr-container { margin: 20px 0; }
              .qr-code { max-width: 300px; margin: 0 auto; }
              .details { text-align: left; max-width: 400px; margin: 20px auto; }
              .details div { margin: 5px 0; }
            </style>
          </head>
          <body>
            <h2>Digital ID Verification QR Code</h2>
            <div class="qr-container">
              <img src="${generatedQR.qrCode}" alt="QR Code" class="qr-code" />
            </div>
            <div class="details">
              <div><strong>Name:</strong> ${generatedQR.citizen.name}</div>
              <div><strong>Purpose:</strong> ${purpose}</div>
              <div><strong>Expires:</strong> ${new Date(generatedQR.expiresAt).toLocaleString()}</div>
              <div><strong>Generated By:</strong> ${session?.user?.firstName || 'Staff'}</div>
              <div><strong>Generated On:</strong> ${new Date().toLocaleString()}</div>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const resetForm = () => {
    setSelectedCitizen('');
    setPurpose('');
    setExpiryMinutes(5);
    setGeneratedQR(null);
    setDownloadStatus('idle');
  };

  const filteredCitizens = citizens.filter(
    (citizen) =>
      citizen.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      citizen.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = expires.getTime() - now.getTime();

    if (diff <= 0) return 'Expired';

    const minutes = Math.floor(diff / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  };

  if (
    !session?.user ||
    (session.user.role !== 'staff' && session.user.role !== 'admin')
  ) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center gap-2 text-gray-500">
            <Shield className="h-5 w-5" />
            <p>Access denied. Staff authorization required.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium uppercase tracking-wide">
                  QR Generator
                </p>
                <p className="text-2xl font-bold mt-1">Active</p>
                <p className="text-blue-100 text-sm mt-1">
                  Create secure codes
                </p>
              </div>
              <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center">
                <QrCode className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm font-medium uppercase tracking-wide">
                  Security
                </p>
                <p className="text-2xl font-bold mt-1">256-bit</p>
                <p className="text-emerald-100 text-sm mt-1">
                  Time-limited access
                </p>
              </div>
              <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Shield className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-violet-500 to-violet-600 text-white border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-violet-100 text-sm font-medium uppercase tracking-wide">
                  Generated
                </p>
                <p className="text-2xl font-bold mt-1">{qrHistory.length}</p>
                <p className="text-violet-100 text-sm mt-1">
                  Total codes created
                </p>
              </div>
              <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center">
                <History className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* QR Code Generation Form */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-t-lg">
          <CardTitle className="flex items-center gap-3 text-xl">
            <div className="h-10 w-10 bg-blue-500 rounded-lg flex items-center justify-center">
              <QrCode className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-gray-900">Generate QR Code for Citizen</div>
              <CardDescription className="text-sm font-normal mt-1">
                Create secure, time-sensitive QR codes for digital identity
                verification
              </CardDescription>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-8 p-8">
          {/* Citizen Search and Selection */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-3">
              <User className="h-5 w-5 text-blue-600" />
              <Label
                htmlFor="citizen-search"
                className="text-lg font-semibold text-gray-900"
              >
                Select Citizen
              </Label>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  id="citizen-search"
                  placeholder="Search by name or email address..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 h-12 text-base border-2 border-gray-200 focus:border-blue-500 rounded-xl"
                />
              </div>

              <Select
                value={selectedCitizen}
                onValueChange={setSelectedCitizen}
              >
                <SelectTrigger className="h-12 text-base border-2 border-gray-200 focus:border-blue-500 rounded-xl">
                  <SelectValue placeholder="Choose a citizen from the list" />
                </SelectTrigger>
                <SelectContent className="rounded-xl bg-white border-2 border-gray-200 shadow-2xl backdrop-blur-sm z-50">
                  {filteredCitizens.map((citizen) => (
                    <SelectItem
                      key={citizen.id}
                      value={citizen.id}
                      disabled={!citizen.hasDigitalId}
                      className="py-4 px-4 hover:bg-blue-50 focus:bg-blue-50 data-[highlighted]:bg-blue-50 border-b border-gray-100 last:border-b-0"
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-3">
                          <div
                            className={`h-10 w-10 rounded-full flex items-center justify-center font-semibold text-white ${
                              citizen.hasDigitalId
                                ? 'bg-green-500'
                                : 'bg-gray-400'
                            }`}
                          >
                            {citizen.name
                              .split(' ')
                              .map((n) => n[0])
                              .join('')
                              .toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">
                              {citizen.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {citizen.email}
                            </div>
                          </div>
                        </div>
                        {citizen.hasDigitalId ? (
                          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 font-medium">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Active ID
                          </Badge>
                        ) : (
                          <Badge
                            variant="secondary"
                            className="bg-gray-100 text-gray-600 border-gray-200"
                          >
                            <AlertCircle className="h-3 w-3 mr-1" />
                            No Digital ID
                          </Badge>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                  {filteredCitizens.length === 0 && (
                    <SelectItem value="no-results" disabled>
                      No citizens found
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
              {selectedCitizen && (
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 border-l-4 border-blue-500 p-4 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 bg-blue-500 rounded-lg flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <div className="font-semibold text-blue-900">
                        Selected Citizen
                      </div>
                      <div className="text-blue-700">
                        {citizens.find((c) => c.id === selectedCitizen)?.name}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <Separator className="my-6" />

          {/* Purpose and Settings */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="h-5 w-5 text-green-600" />
                <Label
                  htmlFor="purpose"
                  className="text-lg font-semibold text-gray-900"
                >
                  Verification Purpose
                </Label>
              </div>
              <Select value={purpose} onValueChange={setPurpose}>
                <SelectTrigger className="h-12 text-base border-2 border-gray-200 focus:border-green-500 rounded-xl">
                  <SelectValue placeholder="What is this QR code for?" />
                </SelectTrigger>
                <SelectContent className="rounded-xl bg-white border-2 border-gray-200 shadow-2xl backdrop-blur-sm z-50">
                  <SelectItem
                    value="document_collection"
                    className="py-3 hover:bg-blue-50 focus:bg-blue-50 data-[highlighted]:bg-blue-50"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-blue-600" />
                      <span>Document Collection</span>
                    </div>
                  </SelectItem>
                  <SelectItem
                    value="banking"
                    className="py-3 hover:bg-green-50 focus:bg-green-50 data-[highlighted]:bg-green-50"
                  >
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-green-600" />
                      <span>Banking Services</span>
                    </div>
                  </SelectItem>
                  <SelectItem
                    value="voting"
                    className="py-3 hover:bg-purple-50 focus:bg-purple-50 data-[highlighted]:bg-purple-50"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-purple-600" />
                      <span>Electoral Verification</span>
                    </div>
                  </SelectItem>
                  <SelectItem
                    value="government_service"
                    className="py-3 hover:bg-indigo-50 focus:bg-indigo-50 data-[highlighted]:bg-indigo-50"
                  >
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-indigo-600" />
                      <span>Government Service</span>
                    </div>
                  </SelectItem>
                  <SelectItem
                    value="police_check"
                    className="py-3 hover:bg-red-50 focus:bg-red-50 data-[highlighted]:bg-red-50"
                  >
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <span>Police Verification</span>
                    </div>
                  </SelectItem>
                  <SelectItem
                    value="healthcare"
                    className="py-3 hover:bg-teal-50 focus:bg-teal-50 data-[highlighted]:bg-teal-50"
                  >
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-teal-600" />
                      <span>Healthcare Access</span>
                    </div>
                  </SelectItem>
                  <SelectItem
                    value="employment"
                    className="py-3 hover:bg-orange-50 focus:bg-orange-50 data-[highlighted]:bg-orange-50"
                  >
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-orange-600" />
                      <span>Employment Verification</span>
                    </div>
                  </SelectItem>
                  <SelectItem
                    value="education"
                    className="py-3 hover:bg-yellow-50 focus:bg-yellow-50 data-[highlighted]:bg-yellow-50"
                  >
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-yellow-600" />
                      <span>Education Services</span>
                    </div>
                  </SelectItem>
                  <SelectItem
                    value="other"
                    className="py-3 hover:bg-gray-50 focus:bg-gray-50 data-[highlighted]:bg-gray-50"
                  >
                    <div className="flex items-center gap-2">
                      <QrCode className="h-4 w-4 text-gray-600" />
                      <span>Other Purpose</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-3">
                <Timer className="h-5 w-5 text-orange-600" />
                <Label
                  htmlFor="expiry"
                  className="text-lg font-semibold text-gray-900"
                >
                  Expiry Time
                </Label>
              </div>
              <Select
                value={expiryMinutes.toString()}
                onValueChange={(value) => setExpiryMinutes(parseInt(value))}
              >
                <SelectTrigger className="h-12 text-base border-2 border-gray-200 focus:border-orange-500 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl bg-white border-2 border-gray-200 shadow-2xl backdrop-blur-sm z-50 max-h-60 overflow-y-auto">
                  <SelectItem
                    value="2"
                    className="py-3 hover:bg-red-50 focus:bg-red-50 data-[highlighted]:bg-red-50"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span>2 minutes</span>
                      <Badge
                        variant="secondary"
                        className="bg-red-100 text-red-700"
                      >
                        Quick
                      </Badge>
                    </div>
                  </SelectItem>
                  <SelectItem
                    value="5"
                    className="py-3 hover:bg-blue-50 focus:bg-blue-50 data-[highlighted]:bg-blue-50"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span>5 minutes</span>
                      <Badge
                        variant="secondary"
                        className="bg-blue-100 text-blue-700"
                      >
                        Standard
                      </Badge>
                    </div>
                  </SelectItem>
                  <SelectItem
                    value="10"
                    className="py-3 hover:bg-green-50 focus:bg-green-50 data-[highlighted]:bg-green-50"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span>10 minutes</span>
                      <Badge
                        variant="secondary"
                        className="bg-green-100 text-green-700"
                      >
                        Extended
                      </Badge>
                    </div>
                  </SelectItem>
                  <SelectItem
                    value="15"
                    className="py-3 hover:bg-orange-50 focus:bg-orange-50 data-[highlighted]:bg-orange-50"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span>15 minutes</span>
                      <Badge
                        variant="secondary"
                        className="bg-orange-100 text-orange-700"
                      >
                        Long
                      </Badge>
                    </div>
                  </SelectItem>
                  <SelectItem
                    value="30"
                    className="py-3 hover:bg-purple-50 focus:bg-purple-50 data-[highlighted]:bg-purple-50"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span>30 minutes</span>
                      <Badge
                        variant="secondary"
                        className="bg-purple-100 text-purple-700"
                      >
                        Extended
                      </Badge>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              <div className="bg-orange-50 border-l-4 border-orange-400 p-3 rounded-lg">
                <div className="flex items-center gap-2 text-orange-800">
                  <Timer className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    QR code will expire after {expiryMinutes} minute
                    {expiryMinutes !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <Separator className="my-8" />
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              onClick={generateQRCode}
              disabled={loading || !selectedCitizen || !purpose}
              className="flex-1 h-14 text-lg font-semibold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg rounded-xl"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-5 w-5 mr-3 animate-spin" />
                  Generating QR Code...
                </>
              ) : (
                <>
                  <QrCode className="h-5 w-5 mr-3" />
                  Generate Secure QR Code
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={resetForm}
              disabled={loading}
              className="h-14 px-8 text-base border-2 border-gray-300 hover:border-gray-400 rounded-xl"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Reset Form
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Generated QR Code Display */}
      {generatedQR && (
        <Card className="border-0 shadow-2xl bg-gradient-to-br from-emerald-50 to-green-50">
          <CardHeader className="bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-t-lg">
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="h-10 w-10 bg-white/20 rounded-lg flex items-center justify-center">
                <CheckCircle className="h-6 w-6" />
              </div>
              <div>
                <div>QR Code Generated Successfully!</div>
                <CardDescription className="text-emerald-100 mt-1 font-normal">
                  Secure verification code for {generatedQR.citizen.name} -{' '}
                  {purpose.replace('_', ' ')}
                </CardDescription>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8 p-8">
            <div className="flex flex-col xl:flex-row gap-8">
              {/* QR Code Display */}
              <div className="flex-1 flex justify-center">
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 relative">
                  <div className="absolute -top-3 -left-3 h-6 w-6 bg-emerald-500 rounded-full"></div>
                  <div className="absolute -top-3 -right-3 h-6 w-6 bg-emerald-500 rounded-full"></div>
                  <div className="absolute -bottom-3 -left-3 h-6 w-6 bg-emerald-500 rounded-full"></div>
                  <div className="absolute -bottom-3 -right-3 h-6 w-6 bg-emerald-500 rounded-full"></div>

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={generatedQR.qrCode}
                    alt="Generated QR Code"
                    className="w-64 h-64 rounded-xl shadow-sm"
                  />

                  <div className="text-center mt-6 space-y-2">
                    <div className="flex items-center justify-center gap-2">
                      <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></div>
                      <div className="text-lg font-bold text-gray-900">
                        Active QR Code
                      </div>
                      <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></div>
                    </div>
                    <div className="text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-lg">
                      Expires:{' '}
                      {new Date(generatedQR.expiresAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="flex-1 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm font-medium">Citizen</div>
                        <div className="text-sm text-gray-600">
                          {generatedQR.citizen.name}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm font-medium">Purpose</div>
                        <div className="text-sm text-gray-600 capitalize">
                          {purpose.replace('_', ' ')}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm font-medium">Expires At</div>
                        <div className="text-sm text-gray-600">
                          {new Date(generatedQR.expiresAt).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm font-medium">Generated</div>
                        <div className="text-sm text-gray-600">
                          {new Date().toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Button
                    onClick={downloadQRCode}
                    variant="outline"
                    className="h-12 flex items-center gap-3 border-2 border-blue-200 hover:border-blue-400 hover:bg-blue-50 rounded-xl"
                  >
                    {downloadStatus === 'downloading' ? (
                      <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />
                    ) : downloadStatus === 'success' ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <Download className="h-5 w-5 text-blue-600" />
                    )}
                    <span className="font-medium">
                      {downloadStatus === 'downloading'
                        ? 'Downloading...'
                        : downloadStatus === 'success'
                          ? 'Downloaded'
                          : 'Download PNG'}
                    </span>
                  </Button>

                  <Button
                    onClick={printQRCode}
                    variant="outline"
                    className="h-12 flex items-center gap-3 border-2 border-purple-200 hover:border-purple-400 hover:bg-purple-50 rounded-xl"
                  >
                    <Printer className="h-5 w-5 text-purple-600" />
                    <span className="font-medium">Print QR Code</span>
                  </Button>

                  <Button
                    onClick={() =>
                      copyToClipboard(generatedQR.qrCode, 'QR Code data')
                    }
                    variant="outline"
                    className="h-12 flex items-center gap-3 border-2 border-orange-200 hover:border-orange-400 hover:bg-orange-50 rounded-xl"
                  >
                    <Copy className="h-5 w-5 text-orange-600" />
                    <span className="font-medium">Copy Image</span>
                  </Button>

                  <Button
                    onClick={() =>
                      copyToClipboard(
                        JSON.stringify(generatedQR.qrData, null, 2),
                        'QR metadata'
                      )
                    }
                    variant="outline"
                    className="h-12 flex items-center gap-3 border-2 border-green-200 hover:border-green-400 hover:bg-green-50 rounded-xl"
                  >
                    <Share2 className="h-5 w-5 text-green-600" />
                    <span className="font-medium">Copy Metadata</span>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* QR Code History */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-t-lg flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="h-10 w-10 bg-indigo-500 rounded-lg flex items-center justify-center">
                <History className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="text-gray-900">QR Code History</div>
                <CardDescription className="text-sm font-normal mt-1">
                  Recently generated QR codes and their status (
                  {qrHistory.length} total)
                </CardDescription>
              </div>
            </CardTitle>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchQRHistory(true)}
            disabled={isRefreshing}
            className="border-2 border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50 rounded-lg"
          >
            {isRefreshing ? (
              <RefreshCw className="h-4 w-4 animate-spin text-indigo-600" />
            ) : (
              <RefreshCw className="h-4 w-4 text-indigo-600" />
            )}
          </Button>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {qrHistory.map((qr) => {
              const isExpired = new Date(qr.expires_at) < new Date();
              const timeLeft = isExpired
                ? 'Expired'
                : getTimeRemaining(qr.expires_at);

              return (
                <div
                  key={qr.id}
                  className="flex items-center justify-between p-6 border-2 border-gray-100 rounded-xl hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`h-12 w-12 rounded-xl flex items-center justify-center shadow-sm ${
                        qr.used
                          ? 'bg-gradient-to-br from-emerald-500 to-green-600'
                          : isExpired
                            ? 'bg-gradient-to-br from-red-500 to-red-600'
                            : 'bg-gradient-to-br from-yellow-500 to-orange-500'
                      }`}
                    >
                      {qr.used ? (
                        <CheckCircle className="h-6 w-6 text-white" />
                      ) : isExpired ? (
                        <AlertCircle className="h-6 w-6 text-white" />
                      ) : (
                        <Clock className="h-6 w-6 text-white" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 text-lg">
                        {qr.first_name} {qr.last_name}
                      </div>
                      <div className="text-base text-gray-600 capitalize font-medium">
                        {qr.purpose
                          ? qr.purpose.replace('_', ' ')
                          : 'Unknown Purpose'}
                      </div>
                      <div className="text-sm text-gray-400 flex items-center gap-2 mt-1">
                        <Calendar className="h-3 w-3" />
                        Generated: {new Date(qr.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="text-right space-y-2 flex flex-col items-end">
                    <Badge
                      className={`px-3 py-1 font-semibold ${
                        qr.used
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : isExpired
                            ? 'bg-red-100 text-red-800 border-red-300'
                            : 'bg-yellow-100 text-yellow-800 border-yellow-300'
                      }`}
                    >
                      {qr.used
                        ? '✓ Used'
                        : isExpired
                          ? '✗ Expired'
                          : '⚡ Active'}
                    </Badge>
                    {!qr.used && !isExpired && (
                      <div className="text-sm text-gray-600 flex items-center gap-2 bg-yellow-50 px-3 py-1 rounded-lg border">
                        <Timer className="h-4 w-4 text-yellow-600" />
                        <span className="font-medium">{timeLeft}</span>
                      </div>
                    )}
                    {isExpired && (
                      <div className="text-sm text-red-600 flex items-center gap-2 bg-red-50 px-3 py-1 rounded-lg border">
                        <AlertCircle className="h-4 w-4" />
                        <span className="font-medium">
                          Expired {new Date(qr.expires_at).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-3 text-sm hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                  </div>
                </div>
              );
            })}

            {qrHistory.length === 0 && (
              <div className="text-center py-16 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border-2 border-dashed border-gray-300">
                <div className="h-16 w-16 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-6">
                  <QrCode className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">
                  No QR Codes Generated Yet
                </h3>
                <p className="text-gray-500 mb-4 max-w-sm mx-auto">
                  Generate your first QR code using the form above. All
                  generated codes will appear here with their status.
                </p>
                <Button
                  variant="outline"
                  onClick={() => fetchQRHistory(true)}
                  className="border-2 border-gray-300 hover:border-gray-400"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh History
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
