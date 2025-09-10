'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Upload,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  Loader2,
  Shield,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface DocumentUploadProps {
  documentType: string;
  label: string;
  description: string;
  required?: boolean;
  onFileChange: (file: File | null, ocrData?: any) => void;
  acceptedTypes?: string[];
  maxSize?: number; // in MB
}

interface OCRResult {
  success: boolean;
  extractedText?: string;
  confidenceScore?: number;
  processingTime?: number;
  error?: string;
}

export function EnhancedDocumentUpload({
  documentType,
  label,
  description,
  required = false,
  onFileChange,
  acceptedTypes = ['.pdf', '.jpg', '.jpeg', '.png'],
  maxSize = 5,
}: DocumentUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null);
  const [showOcrText, setShowOcrText] = useState(false);
  const { toast } = useToast();

  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0] || null;

    if (!file) {
      setSelectedFile(null);
      setOcrResult(null);
      onFileChange(null);
      return;
    }

    // Validate file type
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!acceptedTypes.includes(fileExtension)) {
      toast({
        title: 'Invalid File Type',
        description: `Please select a file with one of these types: ${acceptedTypes.join(', ')}`,
        variant: 'destructive',
      });
      return;
    }

    // Validate file size
    if (file.size > maxSize * 1024 * 1024) {
      toast({
        title: 'File Too Large',
        description: `File size must be less than ${maxSize}MB`,
        variant: 'destructive',
      });
      return;
    }

    setSelectedFile(file);
    onFileChange(file);

    // Process with OCR
    await processDocumentWithOCR(file);
  };

  const processDocumentWithOCR = async (file: File) => {
    setIsProcessing(true);
    setOcrResult(null);

    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('documentType', documentType);

      const response = await fetch('/api/ocr/process', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        setOcrResult({
          success: true,
          extractedText: result.extractedText,
          confidenceScore: result.confidenceScore,
          processingTime: result.processingTime,
        });

        // Pass OCR data to parent component
        onFileChange(file, result);

        toast({
          title: 'OCR Processing Complete',
          description: `Document processed successfully with ${(result.confidenceScore * 100).toFixed(1)}% confidence`,
        });
      } else {
        setOcrResult({
          success: false,
          error: result.error || 'OCR processing failed',
        });

        toast({
          title: 'OCR Processing Failed',
          description: result.error || 'Failed to process document with OCR',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('OCR processing error:', error);
      setOcrResult({
        success: false,
        error: 'Failed to process document',
      });

      toast({
        title: 'OCR Processing Error',
        description: 'An error occurred while processing the document',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 0.9) return 'bg-green-100 text-green-800 border-green-200';
    if (score >= 0.75) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  const getConfidenceLabel = (score: number) => {
    if (score >= 0.9) return 'High';
    if (score >= 0.75) return 'Medium';
    return 'Low';
  };

  const removeFile = () => {
    setSelectedFile(null);
    setOcrResult(null);
    onFileChange(null);
  };

  return (
    <div className="space-y-4">
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
        {!selectedFile ? (
          <>
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h4 className="font-medium mb-2">
              {label} {required && <span className="text-red-500">*</span>}
            </h4>
            <p className="text-sm text-gray-600 mb-4">{description}</p>
            <input
              type="file"
              id={`file-${documentType}`}
              className="hidden"
              accept={acceptedTypes.join(',')}
              onChange={handleFileSelect}
            />
            <Label htmlFor={`file-${documentType}`}>
              <Button variant="outline" asChild>
                <div>
                  <Upload className="w-4 h-4 mr-2" />
                  Choose File
                </div>
              </Button>
            </Label>
            <p className="text-xs text-gray-500 mt-2">
              Accepted formats: {acceptedTypes.join(', ')} • Max size: {maxSize}
              MB
            </p>
          </>
        ) : (
          <div className="text-left">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <FileText className="w-8 h-8 text-blue-500" />
                <div>
                  <h4 className="font-medium">{selectedFile.name}</h4>
                  <p className="text-sm text-gray-600">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={removeFile}>
                Remove
              </Button>
            </div>

            {isProcessing && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                  <span className="text-sm text-blue-600">
                    Processing with OCR...
                  </span>
                </div>
                <Progress value={75} className="h-2" />
              </div>
            )}

            {ocrResult && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {ocrResult.success ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                    <span className="font-medium">
                      {ocrResult.success ? 'OCR Complete' : 'OCR Failed'}
                    </span>
                  </div>

                  {ocrResult.success && ocrResult.confidenceScore && (
                    <Badge
                      className={getConfidenceColor(ocrResult.confidenceScore)}
                    >
                      {getConfidenceLabel(ocrResult.confidenceScore)} Confidence
                    </Badge>
                  )}
                </div>

                {ocrResult.success && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Confidence Score:</span>
                      <span className="font-medium">
                        {(ocrResult.confidenceScore! * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Processing Time:</span>
                      <span className="font-medium">
                        {ocrResult.processingTime}ms
                      </span>
                    </div>

                    <div className="mt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowOcrText(!showOcrText)}
                        className="w-full"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        {showOcrText ? 'Hide' : 'View'} Extracted Text
                      </Button>

                      {showOcrText && ocrResult.extractedText && (
                        <Card className="mt-2">
                          <CardContent className="p-3">
                            <div className="text-xs text-gray-700 whitespace-pre-wrap max-h-32 overflow-y-auto">
                              {ocrResult.extractedText}
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  </div>
                )}

                {!ocrResult.success && (
                  <div className="flex items-center space-x-2 text-sm text-red-600">
                    <AlertCircle className="w-4 h-4" />
                    <span>{ocrResult.error}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {selectedFile && (
        <div className="flex items-center space-x-2 text-sm text-blue-600">
          <Shield className="w-4 h-4" />
          <span>
            Document will be automatically processed with OCR for verification
          </span>
        </div>
      )}
    </div>
  );
}
