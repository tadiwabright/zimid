'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import QrScanner from 'qr-scanner';
import {
  QrCode,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Shield,
  Camera,
  ScanLine,
  Power,
  RefreshCw,
  Wifi,
  WifiOff,
  Monitor,
  Scan,
} from 'lucide-react';

interface DigitalIdData {
  idNumber: string;
  fullName: string;
  dateOfBirth: string;
  placeOfBirth: string;
  nationality: string;
  gender: string;
  address: string;
  issueDate: string;
  expiryDate: string;
  status: string;
  digitalSignature: string;
  verifiedAt: string;
}

export function QRScanner() {
  const [isScanning, setIsScanning] = useState(false);
  const [scannedData, setScannedData] = useState<DigitalIdData | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scannerStatus, setScannerStatus] = useState<
    'idle' | 'initializing' | 'ready' | 'scanning' | 'error'
  >('idle');
  const [connectionStatus, setConnectionStatus] = useState<
    'online' | 'offline'
  >('online');
  const videoRef = useRef<HTMLVideoElement>(null);
  const qrScannerRef = useRef<QrScanner | null>(null);
  const { toast } = useToast();

  // Monitor connection status
  useEffect(() => {
    const handleOnline = () => setConnectionStatus('online');
    const handleOffline = () => setConnectionStatus('offline');

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const startScanning = async () => {
    setScannerStatus('initializing');
    setIsScanning(true); // Set this first so video element is rendered

    // Wait a bit for the video element to be rendered and mounted
    await new Promise((resolve) => setTimeout(resolve, 500));

    if (!videoRef.current) {
      setError(
        'Video element not available. Please refresh the page and try again.'
      );
      setScannerStatus('error');
      setIsScanning(false);
      toast({
        title: 'Scanner Error',
        description: 'Unable to initialize video element',
        variant: 'destructive',
      });
      return;
    }

    try {
      setError(null);

      // Check for camera availability
      const hasCamera = await QrScanner.hasCamera();
      if (!hasCamera) {
        setError('No camera detected on this device');
        setScannerStatus('error');
        setIsScanning(false);
        toast({
          title: 'Camera Error',
          description: 'No camera found on this device',
          variant: 'destructive',
        });
        return;
      }

      setScannerStatus('ready');

      // Create QR scanner instance
      qrScannerRef.current = new QrScanner(
        videoRef.current,
        (result) => {
          if (result?.data) {
            console.log('QR Code detected:', result.data);
            setScannerStatus('scanning');
            handleQRCodeDetected(result.data);
          }
        },
        {
          highlightScanRegion: true,
          highlightCodeOutline: true,
          preferredCamera: 'environment',
          maxScansPerSecond: 5,
        }
      );

      // Start the scanner
      console.log('Starting QR scanner...');
      await qrScannerRef.current.start();
      setScannerStatus('scanning');

      toast({
        title: 'Scanner Active',
        description: 'Point your camera at a QR code to scan',
      });
    } catch (error: unknown) {
      console.error('Scanner initialization error:', error);
      setScannerStatus('error');
      setIsScanning(false);

      let errorMessage = 'Failed to initialize camera';
      if (error instanceof Error) {
        console.log('Error details:', {
          name: error.name,
          message: error.message,
        });

        if (
          error.name === 'NotAllowedError' ||
          error.message?.includes('Permission denied')
        ) {
          errorMessage =
            'Camera permission denied. Please allow camera access and try again.';
        } else if (error.name === 'NotFoundError') {
          errorMessage = 'No camera found on this device.';
        } else if (error.name === 'NotSupportedError') {
          errorMessage =
            'Camera not supported in this browser. Try using Chrome or Firefox.';
        } else if (error.name === 'NotReadableError') {
          errorMessage =
            'Camera is being used by another application. Please close other apps and try again.';
        } else if (error.message?.includes('https')) {
          errorMessage =
            'Camera requires secure connection (HTTPS) in production.';
        }
      }

      setError(errorMessage);
      toast({
        title: 'Camera Error',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const stopScanning = () => {
    if (qrScannerRef.current) {
      qrScannerRef.current.stop();
      qrScannerRef.current.destroy();
      qrScannerRef.current = null;
    }
    setIsScanning(false);
    setScannerStatus('idle');
  };

  const handleQRCodeDetected = async (qrData: string) => {
    setIsVerifying(true);
    stopScanning();

    try {
      const parsedData = JSON.parse(qrData);

      if (parsedData.type !== 'citizen_digital_id') {
        setError('Invalid QR code type');
        setScannerStatus('error');
        setIsVerifying(false);
        return;
      }

      const response = await fetch('/api/qr-code/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrData }),
      });

      const result = await response.json();

      if (response.ok && result.verified) {
        setScannedData(result.digitalId);
        setScannerStatus('idle');
        toast({
          title: 'Verification Successful',
          description: `Verified: ${result.digitalId.fullName}`,
        });
      } else {
        setError(result.error || 'Verification failed');
        setScannerStatus('error');
      }
    } catch {
      setError('Invalid QR code format');
      setScannerStatus('error');
    } finally {
      setIsVerifying(false);
    }
  };

  const resetScanner = () => {
    setScannedData(null);
    setError(null);
    setScannerStatus('idle');
  };

  const getStatusColor = () => {
    switch (scannerStatus) {
      case 'ready':
      case 'scanning':
        return 'bg-green-500';
      case 'initializing':
        return 'bg-yellow-500';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusText = () => {
    switch (scannerStatus) {
      case 'initializing':
        return 'Initializing...';
      case 'ready':
        return 'Camera Ready';
      case 'scanning':
        return 'Scanning Active';
      case 'error':
        return 'Error';
      default:
        return 'Offline';
    }
  };

  useEffect(() => {
    return () => {
      stopScanning();
    };
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
      {/* Main Scanner Display */}
      <div className="lg:col-span-2">
        <Card className="bg-gray-900 text-white border-gray-700 h-full">
          <CardHeader className="border-b border-gray-700">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="h-8 w-8 bg-blue-500 rounded-lg flex items-center justify-center">
                  <Monitor className="w-5 h-5" />
                </div>
                ID Scanner Display
              </CardTitle>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div
                    className={`h-2 w-2 rounded-full ${connectionStatus === 'online' ? 'bg-green-400' : 'bg-red-400'}`}
                  ></div>
                  <span className="text-sm text-gray-300">
                    {connectionStatus === 'online' ? 'Online' : 'Offline'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className={`h-2 w-2 rounded-full animate-pulse ${getStatusColor()}`}
                  ></div>
                  <span className="text-sm text-gray-300">
                    {getStatusText()}
                  </span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 flex-1 flex flex-col">
            {/* Scanner Display Area */}
            <div className="flex-1 flex items-center justify-center min-h-[400px]">
              {/* Video element - always in DOM for camera access */}
              <div className="text-center space-y-4 w-full max-w-md">
                <div className="relative">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-80 rounded-xl border-2 border-blue-500 bg-black object-cover ${isScanning ? 'block' : 'hidden'}`}
                  />

                  {!isScanning && !isVerifying && (
                    <div className="w-full h-80 rounded-xl border-2 border-gray-600 bg-gray-800 flex items-center justify-center">
                      <div className="text-center">
                        <Camera className="w-16 h-16 mx-auto mb-4 text-gray-500" />
                        <p className="text-gray-400">
                          Click &ldquo;Start Scanner&rdquo; to begin
                        </p>
                      </div>
                    </div>
                  )}

                  {isScanning && (
                    <>
                      {/* Scanning Overlay */}
                      <div className="absolute inset-0 pointer-events-none">
                        <div className="relative w-full h-full">
                          {/* Corner Brackets */}
                          <div className="absolute top-4 left-4 w-8 h-8 border-l-4 border-t-4 border-blue-400 rounded-tl-lg"></div>
                          <div className="absolute top-4 right-4 w-8 h-8 border-r-4 border-t-4 border-blue-400 rounded-tr-lg"></div>
                          <div className="absolute bottom-4 left-4 w-8 h-8 border-l-4 border-b-4 border-blue-400 rounded-bl-lg"></div>
                          <div className="absolute bottom-4 right-4 w-8 h-8 border-r-4 border-b-4 border-blue-400 rounded-br-lg"></div>

                          {/* Center Crosshair */}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-16 h-16 border-2 border-blue-400 rounded-lg animate-pulse"></div>
                          </div>

                          {/* Scanning Line */}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-3/4 h-0.5 bg-blue-400 animate-pulse"></div>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {isScanning && (
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 text-blue-400 mb-2">
                      <Scan className="w-5 h-5 animate-spin" />
                      <span className="font-medium">Scanning for QR Codes</span>
                    </div>
                    <p className="text-sm text-gray-400">
                      Position QR code within the frame
                    </p>
                  </div>
                )}
              </div>

              {isVerifying && (
                <div className="text-center space-y-4">
                  <div className="h-80 w-full max-w-md border-2 border-yellow-500 rounded-xl flex items-center justify-center bg-gray-800">
                    <div className="text-center">
                      <RefreshCw className="w-16 h-16 mx-auto text-yellow-500 animate-spin mb-4" />
                      <p className="text-lg text-yellow-400">Verifying ID...</p>
                      <p className="text-sm text-gray-400">
                        Please wait while we verify the digital ID
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="text-center space-y-4 w-full max-w-md">
                  <div className="h-80 w-full border-2 border-red-500 rounded-xl flex items-center justify-center bg-gray-800">
                    <div className="text-center">
                      <XCircle className="w-16 h-16 mx-auto text-red-500 mb-4" />
                      <p className="text-lg text-red-400 mb-2">Scanner Error</p>
                      <p className="text-sm text-gray-400">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {scannedData && (
                <div className="text-center space-y-4 w-full max-w-md">
                  <div className="h-80 w-full border-2 border-green-500 rounded-xl flex items-center justify-center bg-gray-800">
                    <div className="text-center">
                      <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
                      <p className="text-lg text-green-400 mb-2">ID Verified</p>
                      <p className="text-xl font-semibold text-white">
                        {scannedData.fullName}
                      </p>
                      <Badge className="mt-2 bg-green-500 text-white">
                        {scannedData.status.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="flex gap-4 mt-6">
              {!isScanning && !scannedData && !error && (
                <>
                  <Button
                    onClick={startScanning}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                    size="lg"
                  >
                    <Power className="w-5 h-5 mr-2" />
                    Start Scanner
                  </Button>
                  {process.env.NODE_ENV === 'development' && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        const sampleData = {
                          type: 'citizen_digital_id',
                          userId: '938e9543-4ce0-4ee9-a966-8d362b19811b',
                          digitalIdId: 'b70d3c4d-6ae9-4437-bffc-2f679df28d21',
                          purpose: 'testing',
                          generatedBy: '55a2d080-6668-4c24-8aa0-f70d8959f739',
                          timestamp: Date.now(),
                          expiresAt: Date.now() + 10 * 60 * 1000,
                          signature: 'ZW-test12345',
                        };
                        handleQRCodeDetected(JSON.stringify(sampleData));
                      }}
                      className="bg-gray-700 border-gray-600 text-gray-300"
                    >
                      🧪 Test
                    </Button>
                  )}
                </>
              )}

              {isScanning && (
                <Button
                  onClick={stopScanning}
                  variant="destructive"
                  className="flex-1"
                  size="lg"
                >
                  <XCircle className="w-5 h-5 mr-2" />
                  Stop Scanner
                </Button>
              )}

              {error && (
                <Button
                  onClick={() => {
                    setError(null);
                    setScannerStatus('idle');
                  }}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  size="lg"
                >
                  <RefreshCw className="w-5 h-5 mr-2" />
                  Reset Scanner
                </Button>
              )}

              {scannedData && (
                <Button
                  onClick={resetScanner}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  size="lg"
                >
                  <ScanLine className="w-5 h-5 mr-2" />
                  Scan Another
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Side Panel - System Status & Results */}
      <div className="space-y-6">
        {/* System Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              System Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Scanner</span>
                <Badge
                  variant={
                    scannerStatus === 'scanning' ? 'default' : 'secondary'
                  }
                >
                  {getStatusText()}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Connection</span>
                <Badge
                  variant={
                    connectionStatus === 'online' ? 'default' : 'destructive'
                  }
                >
                  {connectionStatus === 'online' ? (
                    <>
                      <Wifi className="w-3 h-3 mr-1" /> Online
                    </>
                  ) : (
                    <>
                      <WifiOff className="w-3 h-3 mr-1" /> Offline
                    </>
                  )}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Camera</span>
                <Badge variant={isScanning ? 'default' : 'secondary'}>
                  {isScanning ? 'Active' : 'Standby'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Verification Results */}
        {scannedData && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Verification Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Full Name:
                  </span>
                  <span className="text-sm text-right">
                    {scannedData.fullName}
                  </span>
                </div>
                <div className="flex items-start justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    ID Number:
                  </span>
                  <span className="text-sm text-right font-mono">
                    {scannedData.idNumber}
                  </span>
                </div>
                <div className="flex items-start justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Status:
                  </span>
                  <Badge
                    className={
                      scannedData.status === 'active'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }
                  >
                    {scannedData.status}
                  </Badge>
                </div>
                <div className="flex items-start justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Gender:
                  </span>
                  <span className="text-sm text-right">
                    {scannedData.gender}
                  </span>
                </div>
                <div className="flex items-start justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Nationality:
                  </span>
                  <span className="text-sm text-right">
                    {scannedData.nationality}
                  </span>
                </div>
                <div className="flex items-start justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Date of Birth:
                  </span>
                  <span className="text-sm text-right">
                    {scannedData.dateOfBirth}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                  <Clock className="w-3 h-3" />
                  Verified: {new Date(scannedData.verifiedAt).toLocaleString()}
                </div>
                <div className="text-xs text-gray-500 break-all">
                  Signature: {scannedData.digitalSignature}
                </div>
              </div>

              <Button
                className="w-full"
                onClick={() => {
                  const printWindow = window.open('', '_blank');
                  if (printWindow && scannedData) {
                    printWindow.document.write(`
                      <!DOCTYPE html>
                      <html>
                      <head>
                        <title>ID Verification - ${scannedData.fullName}</title>
                        <style>
                          body { font-family: Arial, sans-serif; padding: 20px; }
                          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 20px; }
                          .field { margin: 10px 0; }
                          .label { font-weight: bold; }
                          .status { padding: 5px 10px; background: #d4edda; color: #155724; border-radius: 3px; }
                          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #ccc; font-size: 12px; color: #666; }
                        </style>
                      </head>
                      <body>
                        <div class="header">
                          <h1>Digital ID Verification</h1>
                          <p>Republic of Zimbabwe Electronic ID Portal</p>
                        </div>
                        <div class="field"><span class="label">Full Name:</span> ${scannedData.fullName}</div>
                        <div class="field"><span class="label">ID Number:</span> ${scannedData.idNumber}</div>
                        <div class="field"><span class="label">Status:</span> <span class="status">${scannedData.status.toUpperCase()}</span></div>
                        <div class="field"><span class="label">Date of Birth:</span> ${scannedData.dateOfBirth}</div>
                        <div class="field"><span class="label">Gender:</span> ${scannedData.gender}</div>
                        <div class="field"><span class="label">Nationality:</span> ${scannedData.nationality}</div>
                        <div class="footer">
                          <p><strong>Verified On:</strong> ${new Date(scannedData.verifiedAt).toLocaleString()}</p>
                          <p><strong>Digital Signature:</strong> ${scannedData.digitalSignature}</p>
                        </div>
                      </body>
                      </html>
                    `);
                    printWindow.document.close();
                    printWindow.print();
                  }
                }}
              >
                Print Verification
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="w-5 h-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                asChild
              >
                <a href="/staff/dashboard">
                  <Shield className="w-4 h-4 mr-2" />
                  Staff Dashboard
                </a>
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                asChild
              >
                <a href="/staff/applications">
                  <User className="w-4 h-4 mr-2" />
                  View Applications
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
