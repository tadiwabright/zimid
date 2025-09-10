import { type NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { sql } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('document') as File;
    const documentType = formData.get('documentType') as string;

    if (!file) {
      return NextResponse.json(
        { error: 'No document provided' },
        { status: 400 }
      );
    }

    if (!documentType) {
      return NextResponse.json(
        { error: 'Document type not specified' },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'application/pdf',
    ];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          error: 'Invalid file type. Only JPG, PNG, and PDF files are allowed.',
        },
        { status: 400 }
      );
    }

    // Validate file size (5MB limit)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File size too large. Maximum size is 5MB.' },
        { status: 400 }
      );
    }

    // Process document with OCR
    const ocrResult = await processDocumentWithOCR(file, documentType);

    if (ocrResult.success) {
      // Store OCR results in database
      const ocrRecordId = crypto.randomUUID();
      await sql`
        INSERT INTO ocr_results (
          id, user_id, document_type, file_name, file_size, 
          extracted_text, confidence_score, processing_time, 
          created_at
        ) VALUES (
          ${ocrRecordId},
          ${session.user.id},
          ${documentType},
          ${file.name},
          ${file.size},
          ${JSON.stringify(ocrResult.extractedText)},
          ${ocrResult.confidenceScore},
          ${ocrResult.processingTime},
          NOW()
        )
      `;

      return NextResponse.json({
        success: true,
        ocrRecordId,
        extractedText: ocrResult.extractedText,
        confidenceScore: ocrResult.confidenceScore,
        processingTime: ocrResult.processingTime,
        documentType,
        fileName: file.name,
        message: 'Document processed successfully with OCR',
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          error: ocrResult.error || 'OCR processing failed',
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('OCR processing error:', error);
    return NextResponse.json(
      { error: 'OCR processing failed' },
      { status: 500 }
    );
  }
}

// OCR Processing Function
async function processDocumentWithOCR(file: File, documentType: string) {
  try {
    const startTime = Date.now();

    // In a real implementation, you would integrate with OCR services like:
    // - Google Cloud Vision API
    // - AWS Textract
    // - Azure Computer Vision
    // - Tesseract.js for client-side processing

    // For now, we'll simulate OCR processing
    const simulatedOCR = await simulateOCRProcessing(file, documentType);

    const processingTime = Date.now() - startTime;

    return {
      success: true,
      extractedText: simulatedOCR.text,
      confidenceScore: simulatedOCR.confidence,
      processingTime,
      documentType,
    };
  } catch (error) {
    console.error('OCR processing error:', error);
    return {
      success: false,
      error: 'Failed to process document with OCR',
    };
  }
}

// Simulate OCR processing (replace with actual OCR service)
async function simulateOCRProcessing(file: File, documentType: string) {
  // Simulate processing delay
  await new Promise((resolve) =>
    setTimeout(resolve, 2000 + Math.random() * 1000)
  );

  // Generate simulated extracted text based on document type
  let extractedText = '';
  const confidence = 0.85 + Math.random() * 0.15; // 85-100% confidence

  switch (documentType) {
    case 'birthCertificate':
      extractedText = `BIRTH CERTIFICATE
      
REPUBLIC OF ZIMBABWE
DEPARTMENT OF REGISTRAR GENERAL

This is to certify that a child was born to:
Father: John Doe
Mother: Jane Doe (née Smith)
Child: John Junior Doe
Date of Birth: 15 March 1990
Place of Birth: Harare Central Hospital
Registration Number: BC-1990-001234
Date of Registration: 20 March 1990

This certificate is issued under the authority of the Registrar General of Zimbabwe.`;
      break;

    case 'proofOfResidence':
      extractedText = `ZESA HOLDINGS (PRIVATE) LIMITED
ELECTRICITY BILL

Account Number: 123456789
Customer Name: John Doe
Service Address: 123 Main Street, Harare, Zimbabwe
Billing Period: January 2024
Amount Due: $45.67
Due Date: 31 January 2024

This document serves as proof of residence for the above address.`;
      break;

    case 'lostIdCopy':
      extractedText = `NATIONAL IDENTITY DOCUMENT
REPUBLIC OF ZIMBABWE

ID Number: 63-123456-A78-90
Surname: Doe
Given Names: John Junior
Date of Birth: 15 March 1990
Place of Birth: Harare
Nationality: Zimbabwean
Date of Issue: 15 March 2008
Date of Expiry: 15 March 2018
Signature: [Signature]
Photo: [Photo]

This is a photocopy of the original document.`;
      break;

    default:
      extractedText = `Document Type: ${documentType}
File Name: ${file.name}
File Size: ${(file.size / 1024).toFixed(2)} KB

[OCR extracted text would appear here]`;
  }

  return {
    text: extractedText,
    confidence: confidence,
  };
}
