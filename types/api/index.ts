// API Request/Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Authentication API types
export interface LoginRequest {
  email: string;
  password: string;
  type?: 'citizen' | 'staff';
}

export interface LoginResponse {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    isVerified: boolean;
  };
  token: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber: string;
}

// Application API types
export interface CreateApplicationRequest {
  type: 'first-time' | 'renewal' | 'replacement';
  personalInfo: {
    firstName: string;
    middleName?: string;
    lastName: string;
    maidenName?: string;
    alias?: string;
    gender: 'male' | 'female';
    dateOfBirth: string;
    placeOfBirth: string;
    nationality: string;
    phoneNumber: string;
    email: string;
    currentAddress: string;
    permanentAddress: string;
    relativeFullName?: string;
    relationship?: string;
    relativeIdNumber?: string;
  };
  selectedOffice: string;
  documents: FormData;
}

export interface ApplicationStatusResponse {
  id: string;
  status: string;
  submittedAt: string;
  updatedAt: string;
  timeline: TimelineEntry[];
}

export interface TimelineEntry {
  action: string;
  details: string;
  performed_at: string;
  performed_by: string;
}

// Payment API types
export interface PaymentRequest {
  applicationId: string;
  method: 'card' | 'ecocash' | 'innbucks';
  amount: number;
  currency: string;
  cardDetails?: {
    number: string;
    expiry: string;
    cvv: string;
    name: string;
  };
  mobileDetails?: {
    phoneNumber: string;
  };
}

export interface PaymentResponse {
  success: boolean;
  paymentId: string;
  reference: string;
  status: 'pending' | 'completed' | 'failed';
  redirectUrl?: string;
  message: string;
}

// OCR API types
export interface OCRProcessRequest {
  document: File;
  documentType: string;
}

export interface OCRProcessResponse {
  success: boolean;
  extractedText: string;
  confidenceScore: number;
  processingTime: number;
  documentId: string;
}

// Analytics API types
export interface AnalyticsRequest {
  startDate?: string;
  endDate?: string;
  office?: string;
  type?: string;
}

export interface AnalyticsResponse {
  summary: {
    total: number;
    approved: number;
    pending: number;
    rejected: number;
    successRate: number;
    averageProcessingTime: number;
  };
  trends: {
    daily: TimeSeriesPoint[];
    weekly: TimeSeriesPoint[];
    monthly: TimeSeriesPoint[];
  };
}

export interface TimeSeriesPoint {
  period: string;
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  successRate: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
}
