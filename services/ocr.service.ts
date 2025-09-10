import type { 
  ApiResponse, 
  OCRProcessRequest, 
  OCRProcessResponse 
} from '@/types/api';
import type { OCRResult } from '@/types/database';

export class OCRService {
  private static baseUrl = '/api/ocr';

  static async processDocument(data: OCRProcessRequest): Promise<ApiResponse<OCRProcessResponse>> {
    const formData = new FormData();
    formData.append('document', data.document);
    formData.append('documentType', data.documentType);

    const response = await fetch(`${this.baseUrl}/process`, {
      method: 'POST',
      body: formData,
    });

    return response.json();
  }

  static async getDocumentResults(applicationId: string): Promise<ApiResponse<OCRResult[]>> {
    const response = await fetch(`${this.baseUrl}/results/${applicationId}`);
    return response.json();
  }

  static async verifyDocument(
    documentId: string, 
    verified: boolean
  ): Promise<ApiResponse<void>> {
    const response = await fetch(`${this.baseUrl}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ documentId, verified }),
    });

    return response.json();
  }

  static async reprocessDocument(documentId: string): Promise<ApiResponse<OCRProcessResponse>> {
    const response = await fetch(`${this.baseUrl}/reprocess`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ documentId }),
    });

    return response.json();
  }

  static validateFileType(file: File): boolean {
    const allowedTypes = [
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'application/pdf'
    ];
    return allowedTypes.includes(file.type);
  }

  static validateFileSize(file: File, maxSizeMB: number = 5): boolean {
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    return file.size <= maxSizeBytes;
  }

  static getConfidenceColor(score: number): string {
    if (score >= 0.9) return 'text-green-600';
    if (score >= 0.7) return 'text-yellow-600';
    return 'text-red-600';
  }

  static getConfidenceLabel(score: number): string {
    if (score >= 0.9) return 'High Confidence';
    if (score >= 0.7) return 'Medium Confidence';
    return 'Low Confidence';
  }
}
