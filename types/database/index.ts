// Database entity types
export interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: 'citizen' | 'officer' | 'manager' | 'admin';
  is_verified: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Application {
  id: string;
  user_id: string;
  application_type: 'first-time' | 'renewal' | 'replacement';
  status: 'pending' | 'under-review' | 'approved' | 'rejected' | 'completed';
  personal_info: ApplicationPersonalInfo;
  documents: ApplicationDocuments;
  selected_office: string;
  created_at: Date;
  updated_at: Date;
  payment_reference?: string;
  ocr_verified: boolean;
}

export interface ApplicationPersonalInfo {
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
}

export interface ApplicationDocuments {
  birthCertificate?: string;
  proofOfResidence?: string;
  additionalDocs?: string;
  lostIdCopy?: string;
}

export interface Payment {
  id: string;
  application_id: string;
  user_id: string;
  payment_id: string;
  reference: string;
  method: 'card' | 'ecocash' | 'innbucks';
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed';
  description: string;
  created_at: Date;
  updated_at: Date;
}

export interface OCRResult {
  id: string;
  application_id: string;
  document_type: string;
  filename: string;
  file_path: string;
  extracted_text: string;
  confidence_score: number;
  processing_time: number;
  created_at: Date;
}

export interface SystemConfig {
  id: string;
  key: string;
  value: string;
  description?: string;
  created_at: Date;
  updated_at: Date;
}
