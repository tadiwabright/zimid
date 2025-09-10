'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { StaffQRGenerator } from '@/components/staff-qr-generator';
import { QRScanner } from '@/components/qr-scanner';
import { Separator } from '@/components/ui/separator';
import {
  QrCode,
  Scan,
  TestTube,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  User,
  Shield,
} from 'lucide-react';

export default function QRTestPage() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<'generate' | 'scan'>('generate');
  const [testResults, setTestResults] = useState<any[]>([]);

  // Test if user can access this page
  if (
    !session?.user ||
    (session.user.role !== 'staff' && session.user.role !== 'admin')
  ) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="p-12">
            <div className="text-center">
              <Shield className="h-16 w-16 mx-auto text-gray-300 mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Access Denied
              </h2>
              <p className="text-gray-600">
                This QR testing page is for staff members only.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center justify-center gap-3">
            <TestTube className="h-8 w-8 text-blue-600" />
            QR Code Testing Suite
          </h1>
          <p className="text-gray-600 mt-2 max-w-2xl mx-auto">
            Test the complete QR code generation and verification workflow.
            Generate QR codes for citizens and then scan them to verify the
            process works correctly.
          </p>
        </div>

        {/* Welcome Message */}
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <User className="h-5 w-5" />
              Welcome, {session.user.firstName}!
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-medium">Testing Workflow:</h4>
                <div className="text-sm text-gray-600 space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>1. Generate a QR code for a citizen</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>2. Switch to scanner tab</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>3. Scan the generated QR code</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>4. Verify identity information</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">Security Features:</h4>
                <div className="text-sm text-gray-600 space-y-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    <span>Time-limited QR codes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    <span>One-time use verification</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    <span>Digital signature validation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    <span>Audit trail logging</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tab Navigation */}
        <div className="flex justify-center">
          <div className="flex bg-gray-100 p-1 rounded-lg">
            <Button
              variant={activeTab === 'generate' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('generate')}
              className="flex items-center gap-2"
            >
              <QrCode className="h-4 w-4" />
              Generate QR Code
            </Button>
            <Button
              variant={activeTab === 'scan' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('scan')}
              className="flex items-center gap-2"
            >
              <Scan className="h-4 w-4" />
              Scan QR Code
            </Button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'generate' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                QR Code Generator
              </h2>
              <Button
                variant="outline"
                onClick={() => setActiveTab('scan')}
                className="flex items-center gap-2"
              >
                Next: Test Scanner
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
            <StaffQRGenerator />
          </div>
        )}

        {activeTab === 'scan' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Scan className="h-5 w-5" />
                QR Code Scanner
              </h2>
              <Button
                variant="outline"
                onClick={() => setActiveTab('generate')}
                className="flex items-center gap-2"
              >
                Back: Generator
                <ArrowRight className="h-4 w-4 transform rotate-180" />
              </Button>
            </div>

            <Card className="bg-amber-50 border-amber-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-amber-800">
                      Testing Instructions
                    </h4>
                    <p className="text-sm text-amber-700 mt-1">
                      If you generated a QR code in the previous tab, you can
                      now test scanning it. Make sure to allow camera access
                      when prompted.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <QRScanner />
          </div>
        )}

        {/* Test Results */}
        {testResults.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Test Results</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {testResults.map((result, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <div className="font-medium">{result.action}</div>
                      <div className="text-sm text-gray-500">
                        {result.timestamp}
                      </div>
                    </div>
                    <Badge
                      variant={result.success ? 'default' : 'destructive'}
                      className={
                        result.success ? 'bg-green-100 text-green-800' : ''
                      }
                    >
                      {result.success ? 'Success' : 'Failed'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
