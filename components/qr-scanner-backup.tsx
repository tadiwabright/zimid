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
  Calendar,
  MapPin,
  Shield,
  Camera,
  ScanLine,
  Monitor,
  Scan,
  RefreshCw,
  Power,
  AlertCircle,
  Wifi,
  WifiOff,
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
  const [scannerStatus, setScannerStatus] = useState<'idle' | 'initializing' | 'ready' | 'scanning' | 'error'>('idle');
  const [connectionStatus, setConnectionStatus] = useState<'online' | 'offline'>('online');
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
    // Wait for video element to be available
    if (!videoRef.current) {
      // Try to wait a bit for the element to be available
      await new Promise(resolve => setTimeout(resolve, 100));
      
      if (!videoRef.current) {
        setError('Video element not available. Please try again.');
        toast({
          title: 'Scanner Error',
          description: 'Unable to initialize camera. Please refresh and try again.',
          variant: 'destructive',
        });
        return;
      }
    }

    try {
      // Reset any previous errors
      setError(null);
      
      // Check if QR scanner is supported
      const hasCamera = await QrScanner.hasCamera();
      if (!hasCamera) {
        const errorMsg = 'No camera found on this device. Please ensure your device has a camera and try again.';
        setError(errorMsg);
        toast({
          title: 'Camera Error',
          description: errorMsg,
          variant: 'destructive',
        });
        return;
      }

      // Create QR scanner instance
      qrScannerRef.current = new QrScanner(
        videoRef.current,
        (result) => {
          if (result?.data) {
            console.log('QR Code detected:', result.data);
            handleQRCodeDetected(result.data);
          }
        },
        {
          highlightScanRegion: true,
          highlightCodeOutline: true,
          preferredCamera: 'environment',
          maxScansPerSecond: 5,
          calculateScanRegion: () => ({
            x: 0.1,
            y: 0.1,
            width: 0.8,
            height: 0.8,
          }),
        }
      );

      console.log('Starting QR scanner...');
      await qrScannerRef.current.start();
      setIsScanning(true);
      setError(null);
      
      toast({
        title: 'Scanner Started',
        description: 'Point your camera at a QR code to scan',
      });
    } catch (error: unknown) {
      console.error('QR Scanner error:', error);
      let errorMessage = 'Unable to access camera for QR scanning';
      
      if (error instanceof Error) {
        if (error.name === 'NotAllowedError' || error.message?.includes('denied')) {
          errorMessage = 'Camera access denied. Please allow camera access and try again.';
        } else if (error.name === 'NotFoundError') {
          errorMessage = 'No camera found on this device.';
        } else if (error.name === 'NotSupportedError') {
          errorMessage = 'Camera not supported in this browser.';
        } else if (error.name === 'NotReadableError') {
          errorMessage = 'Camera is being used by another application.';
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
  };

  const handleQRCodeDetected = async (qrData: string) => {
    setIsVerifying(true);
    stopScanning();

    console.log('Processing QR code data:', qrData);

    try {
      // Validate QR data format first
      let parsedData;
      try {
        parsedData = JSON.parse(qrData);
      } catch {
        setError('Invalid QR code format. Please ensure you are scanning a valid digital ID QR code.');
        toast({
          title: 'Invalid QR Code',
          description: 'This QR code is not in the correct format for digital ID verification.',
          variant: 'destructive',
        });
        setIsVerifying(false);
        return;
      }

      // Check if it's a digital ID QR code
      if (parsedData.type !== 'citizen_digital_id') {
        setError('This QR code is not a valid digital ID QR code.');
        toast({
          title: 'Invalid QR Code Type',
          description: 'Please scan a digital ID QR code.',
          variant: 'destructive',
        });
        setIsVerifying(false);
        return;
      }

      console.log('Sending verification request for:', parsedData);

      const response = await fetch('/api/qr-code/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ qrData }),
      });

      const result = await response.json();
      console.log('Verification response:', result);

      if (response.ok && result.verified) {
        setScannedData(result.digitalId);
        toast({
          title: 'ID Verified Successfully',
          description: `Verified: ${result.digitalId.fullName}`,
        });
      } else {
        let errorMessage = result.error || 'Failed to verify QR code';
        
        // Provide more specific error messages
        if (response.status === 410) {
          errorMessage = 'This QR code has expired. Please request a new QR code.';
        } else if (response.status === 404) {
          errorMessage = 'Digital ID not found or access denied.';
        } else if (response.status === 400) {
          errorMessage = 'Invalid QR code data.';
        }
        
        setError(errorMessage);
        toast({
          title: 'Verification Failed',
          description: errorMessage,
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Verification error:', error);
      const errorMessage = 'Network error during verification. Please check your internet connection and try again.';
      setError(errorMessage);
      toast({
        title: 'Network Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const resetScanner = () => {
    setScannedData(null);
    setError(null);
    // Stop any existing scanner
    if (qrScannerRef.current) {
      qrScannerRef.current.stop();
      qrScannerRef.current.destroy();
      qrScannerRef.current = null;
    }
    setIsScanning(false);
  };

  const retryScanning = async () => {
    resetScanner();
    // Wait a moment then try again
    setTimeout(() => {
      startScanning();
    }, 500);
  };

  useEffect(() => {
    // Ensure video element is properly set up
    if (videoRef.current) {
      videoRef.current.setAttribute('playsinline', 'true');
      videoRef.current.setAttribute('webkit-playsinline', 'true');
    }
    
    return () => {
      stopScanning();
    };
  }, []);

  // Additional effect to handle video element readiness
  useEffect(() => {
    if (isScanning && videoRef.current) {
      console.log('Video element is ready for scanning');
    }
  }, [isScanning]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
      {/* Main Scanner Display */}
      <div className="lg:col-span-2">
        <Card className="bg-gray-900 text-white border-gray-700 h-full">
          <CardHeader className="border-b border-gray-700">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="h-8 w-8 bg-blue-500 rounded-lg flex items-center justify-center">
                  <QrCode className="w-5 h-5" />
                </div>
                ID Scanner Display
              </CardTitle>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${connectionStatus === 'online' ? 'bg-green-400' : 'bg-red-400'}`}></div>
                <span className="text-sm text-gray-300">
                  {connectionStatus === 'online' ? 'Online' : 'Offline'}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
          {/* Always render video element but hide when not scanning */}
          <div className="relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full max-w-md mx-auto border rounded-lg bg-black ${
                isScanning ? 'block' : 'hidden'
              }`}
              style={{ aspectRatio: '1' }}
            />
            
            {!isScanning && !scannedData && (
              <div className="w-full max-w-md mx-auto text-center space-y-4 border-2 border-dashed border-gray-300 rounded-lg p-8">
                <div className="text-center">
                  <QrCode className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <p className="text-sm text-gray-500 mb-4">
                    Camera preview will appear here
                  </p>
                </div>
                <div className="space-y-2">
                  <Button onClick={startScanning} className="w-full">
                    <Camera className="w-4 h-4 mr-2" />
                    Start Scanning
                  </Button>
                  {process.env.NODE_ENV === 'development' && (
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        // Test with sample QR data for development
                        const sampleQRData = {
                          type: 'citizen_digital_id',
                          userId: '938e9543-4ce0-4ee9-a966-8d362b19811b',
                          digitalIdId: 'b70d3c4d-6ae9-4437-bffc-2f679df28d21',
                          purpose: 'testing',
                          generatedBy: '55a2d080-6668-4c24-8aa0-f70d8959f739',
                          timestamp: Date.now(),
                          expiresAt: Date.now() + (10 * 60 * 1000),
                          signature: 'ZW-test12345'
                        };
                        handleQRCodeDetected(JSON.stringify(sampleQRData));
                      }}
                      className="w-full"
                    >
                      🧪 Test with Sample Data (Dev)
                    </Button>
                  )}
                </div>
              </div>
            )}

            {isScanning && (
              <>
                {/* Scanning overlay */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="relative w-full h-full border-2 border-zim-green border-dashed rounded-lg">
                    {/* Corner indicators */}
                    <div className="absolute top-4 left-4 w-6 h-6 border-l-4 border-t-4 border-zim-green"></div>
                    <div className="absolute top-4 right-4 w-6 h-6 border-r-4 border-t-4 border-zim-green"></div>
                    <div className="absolute bottom-4 left-4 w-6 h-6 border-l-4 border-b-4 border-zim-green"></div>
                    <div className="absolute bottom-4 right-4 w-6 h-6 border-r-4 border-b-4 border-zim-green"></div>

                    {/* Scanning line animation */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-3/4 h-0.5 bg-zim-green animate-pulse"></div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 text-center space-y-2">
                  <div className="flex items-center justify-center gap-2 text-sm text-green-600">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span>Scanner Active</span>
                  </div>
                  <p className="text-sm text-gray-600">Position QR code within the frame</p>
                  <p className="text-xs text-gray-500">Scanning will happen automatically</p>
                </div>

                <div className="flex gap-2 mt-4">
                  <Button
                    onClick={stopScanning}
                    variant="outline"
                    className="flex-1"
                  >
                    Stop Scanning
                  </Button>
                  {isVerifying && (
                    <Button disabled className="flex-1">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-zim-green border-t-transparent rounded-full animate-spin"></div>
                        Verifying...
                      </div>
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2 text-red-600 mb-2">
                <XCircle className="w-5 h-5" />
                <span className="font-medium">Error</span>
              </div>
              <p className="text-red-600 mb-3">{error}</p>
              <div className="flex gap-2">
                <Button
                  onClick={retryScanning}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  Retry Scanning
                </Button>
                <Button
                  onClick={resetScanner}
                  variant="ghost"
                  size="sm"
                  className="flex-1"
                >
                  Reset
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {scannedData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              Verified Digital ID
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  {scannedData.fullName}
                </h3>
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Shield className="w-4 h-4 text-gray-500" />
                    <span className="font-medium">ID Number:</span>
                    <span>{scannedData.idNumber}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-gray-500" />
                    <span className="font-medium">Gender:</span>
                    <span>{scannedData.gender}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="font-medium">Date of Birth:</span>
                    <span>{scannedData.dateOfBirth}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <span className="font-medium">Place of Birth:</span>
                    <span>{scannedData.placeOfBirth}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">Nationality:</span>
                    <span>{scannedData.nationality}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">Address:</span>
                    <span>{scannedData.address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">Issue Date:</span>
                    <span>{scannedData.issueDate}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">Expiry Date:</span>
                    <span>{scannedData.expiryDate}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span>
                    Verified at:{' '}
                    {new Date(scannedData.verifiedAt).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                  <span>Digital Signature: {scannedData.digitalSignature}</span>
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  onClick={resetScanner}
                  variant="outline"
                  className="flex-1"
                >
                  <ScanLine className="w-4 h-4 mr-2" />
                  Scan Another
                </Button>
                <Button 
                  className="flex-1"
                  onClick={() => {
                    // Create a printable verification document
                    const printWindow = window.open('', '_blank');
                    if (printWindow && scannedData) {
                      printWindow.document.write(`
                        <!DOCTYPE html>
                        <html>
                        <head>
                          <title>Digital ID Verification - ${scannedData.fullName}</title>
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
                          
                          <div class="field">
                            <span class="label">Full Name:</span> ${scannedData.fullName}
                          </div>
                          <div class="field">
                            <span class="label">ID Number:</span> ${scannedData.idNumber}
                          </div>
                          <div class="field">
                            <span class="label">Status:</span> <span class="status">${scannedData.status.toUpperCase()}</span>
                          </div>
                          <div class="field">
                            <span class="label">Date of Birth:</span> ${scannedData.dateOfBirth}
                          </div>
                          <div class="field">
                            <span class="label">Gender:</span> ${scannedData.gender}
                          </div>
                          <div class="field">
                            <span class="label">Nationality:</span> ${scannedData.nationality}
                          </div>
                          <div class="field">
                            <span class="label">Address:</span> ${scannedData.address}
                          </div>
                          <div class="field">
                            <span class="label">Issue Date:</span> ${scannedData.issueDate}
                          </div>
                          <div class="field">
                            <span class="label">Expiry Date:</span> ${scannedData.expiryDate}
                          </div>
                          
                          <div class="footer">
                            <p><strong>Verified On:</strong> ${new Date(scannedData.verifiedAt).toLocaleString()}</p>
                            <p><strong>Digital Signature:</strong> ${scannedData.digitalSignature}</p>
                            <p>This verification was performed using the Zimbabwe Electronic ID Portal system.</p>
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
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
