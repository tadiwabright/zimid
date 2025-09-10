'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Download,
  Shield,
  QrCode,
  Share2,
  PrinterIcon as Print,
  Eye,
  Calendar,
  MapPin,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function DigitalIdPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [digitalId, setDigitalId] = useState<any>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    const fetchDigitalId = async () => {
      try {
        const response = await fetch('/api/digital-id');
        if (response.ok) {
          const data = await response.json();
          setDigitalId(data.digitalId);
        } else {
          setDigitalId(null);
        }
      } catch (error) {
        console.error('Failed to fetch digital ID:', error);
        setDigitalId(null);
      }
    };

    if (user) {
      fetchDigitalId();
    }
  }, [user]);

  const handleDownloadPDF = () => {
    toast({
      title: 'Download Started',
      description: 'Your digital ID PDF is being downloaded',
    });
  };

  const handleDownloadImage = () => {
    toast({
      title: 'Download Started',
      description: 'Your digital ID image is being downloaded',
    });
  };

  const [qrCode, setQrCode] = useState<string | null>(null);
  const [isGeneratingQR, setIsGeneratingQR] = useState(false);

  const generateQRCode = async () => {
    setIsGeneratingQR(true);
    try {
      const response = await fetch('/api/qr-code/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setQrCode(data.qrCode);
        toast({
          title: 'QR Code Generated',
          description:
            'Your QR code is ready for use. It will expire in 5 minutes.',
        });
      } else {
        throw new Error('Failed to generate QR code');
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate QR code',
        variant: 'destructive',
      });
    } finally {
      setIsGeneratingQR(false);
    }
  };

  const handleShare = () => {
    toast({
      title: 'Share Link Copied',
      description: 'Digital ID verification link copied to clipboard',
    });
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return null;
  }

  if (!digitalId) {
    return (
      <div className="text-center py-16">
        <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          No Digital ID Available
        </h2>
        <p className="text-gray-600 mb-8">
          Your digital ID will be available once your application is approved
          and processed.
        </p>
        <Link href="/dashboard/applications">
          <Button className="bg-zim-green hover:bg-zim-green/90">
            Check Application Status
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zim-black">
            Digital National ID
          </h1>
          <p className="text-gray-600">
            Your official digital identity document
          </p>
        </div>
        <div className="flex space-x-3">
          <Button
            variant="outline"
            onClick={handleShare}
            className="bg-transparent"
          >
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
          <Button
            variant="outline"
            onClick={handlePrint}
            className="bg-transparent"
          >
            <Print className="w-4 h-4 mr-2" />
            Print
          </Button>
        </div>
      </div>

      {/* Digital ID Card */}
      <Card className="max-w-4xl mx-auto shadow-elegant border-2 border-zim-green/20">
        <CardHeader className="bg-gradient-to-r from-zim-green to-zim-black text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8" />
              <div>
                <CardTitle className="text-xl">Republic of Zimbabwe</CardTitle>
                <p className="text-sm opacity-90">National Identity Card</p>
              </div>
            </div>
            <Badge className="bg-white text-zim-green">
              {digitalId.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-8">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Photo and QR Code */}
            <div className="space-y-6">
              <div className="text-center">
                <img
                  src={digitalId.photo || '/placeholder.svg'}
                  alt="ID Photo"
                  className="w-32 h-40 mx-auto border-2 border-gray-300 rounded object-cover"
                />
              </div>
              <div className="text-center space-y-4">
                {qrCode ? (
                  <div className="space-y-2">
                    <img
                      src={qrCode}
                      alt="QR Code"
                      className="w-32 h-32 mx-auto border border-gray-300 rounded-lg"
                    />
                    <p className="text-xs text-gray-500">
                      Active QR Code (5 min expiry)
                    </p>
                    <Button
                      onClick={() => setQrCode(null)}
                      variant="outline"
                      size="sm"
                    >
                      Generate New
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="w-32 h-32 mx-auto border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                      <QrCode className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-xs text-gray-500">
                      Generate QR Code for verification
                    </p>
                    <Button
                      onClick={generateQRCode}
                      disabled={isGeneratingQR}
                      size="sm"
                      className="bg-zim-green hover:bg-zim-green/90"
                    >
                      {isGeneratingQR ? 'Generating...' : 'Generate QR Code'}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Personal Information */}
            <div className="md:col-span-2 space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Full Name
                  </label>
                  <p className="text-lg font-semibold text-zim-black">
                    {digitalId.fullName}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    ID Number
                  </label>
                  <p className="text-lg font-semibold text-zim-black">
                    {digitalId.id}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Date of Birth
                  </label>
                  <p className="text-base text-gray-900">
                    {digitalId.dateOfBirth}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Gender
                  </label>
                  <p className="text-base text-gray-900">{digitalId.gender}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Place of Birth
                  </label>
                  <p className="text-base text-gray-900">
                    {digitalId.placeOfBirth}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Nationality
                  </label>
                  <p className="text-base text-gray-900">
                    {digitalId.nationality}
                  </p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">
                  Address
                </label>
                <p className="text-base text-gray-900">{digitalId.address}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Issue Date
                  </label>
                  <p className="text-base text-gray-900 flex items-center">
                    <Calendar className="w-4 h-4 mr-2 text-zim-green" />
                    {digitalId.issueDate}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Expiry Date
                  </label>
                  <p className="text-base text-gray-900 flex items-center">
                    <Calendar className="w-4 h-4 mr-2 text-zim-red" />
                    {digitalId.expiryDate}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="text-xs text-gray-500">
                  Digital Signature: {digitalId.digitalSignature}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  This is an official digital identity document issued by the
                  Government of Zimbabwe
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Download Options */}
      <Card className="max-w-4xl mx-auto shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center text-zim-black">
            <Download className="w-5 h-5 mr-2" />
            Download Options
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="text-center p-6 border rounded-lg">
              <Download className="w-12 h-12 text-zim-green mx-auto mb-4" />
              <h3 className="font-semibold text-zim-black mb-2">
                PDF Document
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Download your digital ID as a PDF document for official use
              </p>
              <Button
                className="bg-zim-green hover:bg-zim-green/90 text-white"
                onClick={handleDownloadPDF}
              >
                Download PDF
              </Button>
            </div>
            <div className="text-center p-6 border rounded-lg">
              <Download className="w-12 h-12 text-zim-red mx-auto mb-4" />
              <h3 className="font-semibold text-zim-black mb-2">Image File</h3>
              <p className="text-sm text-gray-600 mb-4">
                Download your digital ID as a high-resolution image
              </p>
              <Button
                className="bg-zim-red hover:bg-zim-red/90 text-white"
                onClick={handleDownloadImage}
              >
                Download Image
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage Information */}
      <Card className="max-w-4xl mx-auto shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center text-zim-black">
            <Eye className="w-5 h-5 mr-2" />
            How to Use Your Digital ID
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <QrCode className="w-5 h-5 text-zim-green mt-1" />
              <div>
                <h4 className="font-medium text-zim-black">
                  QR Code Verification
                </h4>
                <p className="text-sm text-gray-600">
                  Organizations can scan the QR code to verify your identity
                  instantly
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Shield className="w-5 h-5 text-zim-green mt-1" />
              <div>
                <h4 className="font-medium text-zim-black">Legal Validity</h4>
                <p className="text-sm text-gray-600">
                  This digital ID has the same legal validity as your physical
                  National ID card
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <MapPin className="w-5 h-5 text-zim-green mt-1" />
              <div>
                <h4 className="font-medium text-zim-black">
                  Accepted Everywhere
                </h4>
                <p className="text-sm text-gray-600">
                  Use for banking, travel, government services, and other
                  official purposes
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
