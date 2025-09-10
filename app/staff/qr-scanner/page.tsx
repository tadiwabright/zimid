'use client';

import { QRScanner } from '@/components/qr-scanner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import {
  Shield,
  QrCode,
  Users,
  Clock,
  ArrowLeft,
  Scan,
  CheckCircle2,
} from 'lucide-react';

export default function QRScannerPage() {
  const router = useRouter();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => router.back()}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Scan className="h-8 w-8 text-blue-600" />
                ID Verification Scanner
              </h1>
              <p className="text-gray-600 mt-2">
                Scan citizen QR codes to verify their digital identity
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            <CheckCircle2 className="h-4 w-4 mr-1" />
            Scanner Ready
          </Badge>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 bg-blue-500 rounded-lg flex items-center justify-center">
                <QrCode className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="font-medium text-blue-900">QR Scanner</div>
                <div className="text-sm text-blue-700">Ready to scan</div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 bg-green-500 rounded-lg flex items-center justify-center">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="font-medium text-green-900">Secure</div>
                <div className="text-sm text-green-700">
                  Encrypted verification
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 bg-purple-500 rounded-lg flex items-center justify-center">
                <Clock className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="font-medium text-purple-900">Real-time</div>
                <div className="text-sm text-purple-700">
                  Instant verification
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              How to Use
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-zim-green text-white rounded-full flex items-center justify-center text-sm font-bold">
                  1
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Start Scanner</h3>
                  <p className="text-sm text-gray-600">
                    Click "Start Scanning" and allow camera access when
                    prompted.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-zim-green text-white rounded-full flex items-center justify-center text-sm font-bold">
                  2
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Scan QR Code</h3>
                  <p className="text-sm text-gray-600">
                    Point the camera at the citizen's QR code. The scanner will
                    automatically detect and verify it.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-zim-green text-white rounded-full flex items-center justify-center text-sm font-bold">
                  3
                </div>
                <div>
                  <h3 className="font-semibold mb-1">View Results</h3>
                  <p className="text-sm text-gray-600">
                    Review the verified ID information and print or save the
                    verification record.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security Notice */}
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-800">
              <Shield className="w-5 h-5" />
              Security Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-amber-700">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>QR codes expire after 5 minutes for security</span>
              </div>
              <div className="flex items-center gap-2">
                <QrCode className="w-4 h-4" />
                <span>Each QR code can only be used once</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>
                  All verification attempts are logged for audit purposes
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* QR Scanner Component */}
        <QRScanner />
      </div>
    </div>
  );
}
