export interface ChatMessage {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  metadata?: {
    step?: string;
    requiresAction?: boolean;
    actionType?: 'upload' | 'payment' | 'login' | 'confirm';
    data?: any;
  };
}

export interface ChatbotApplicationData {
  id?: string;
  userId?: string;
  applicationType: 'first-time' | 'renewal' | 'replacement' | null;
  personalInfo: {
    firstName: string;
    middleName: string;
    lastName: string;
    dateOfBirth: string;
    placeOfBirth: string;
    nationality: string;
    gender: string;
    phoneNumber: string;
    email: string;
    currentAddress: string;
    permanentAddress: string;
  };
  documents: {
    birthCertificate?: {
      filename: string;
      url: string;
      ocrData?: any;
      verified: boolean;
    };
    proofOfResidence?: {
      filename: string;
      url: string;
      ocrData?: any;
      verified: boolean;
    };
    previousId?: {
      filename: string;
      url: string;
      ocrData?: any;
      verified: boolean;
    };
    policeReport?: {
      filename: string;
      url: string;
      ocrData?: any;
      verified: boolean;
    };
    photo?: {
      filename: string;
      url: string;
      verified: boolean;
    };
  };
  paymentStatus: 'pending' | 'completed' | 'failed' | null;
  paymentMethod: 'card' | 'ecocash' | 'innbucks' | null;
  paymentReference?: string;
  status:
    | 'draft'
    | 'submitted'
    | 'under-review'
    | 'approved'
    | 'rejected'
    | 'completed';
  submittedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface OCRResult {
  success: boolean;
  extractedText: string;
  confidence: number;
  fields?: {
    [key: string]: {
      value: string;
      confidence: number;
    };
  };
  errors?: string[];
}

export interface PaymentRequest {
  amount: number;
  currency: string;
  method: 'card' | 'ecocash' | 'innbucks';
  applicationId: string;
  userId: string;
  description: string;
}

export interface PaymentResponse {
  success: boolean;
  paymentId: string;
  reference: string;
  status: 'pending' | 'completed' | 'failed';
  redirectUrl?: string;
  message: string;
}

export interface ChatbotSession {
  id: string;
  userId?: string;
  currentStep: string;
  applicationData: ChatbotApplicationData;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
  category: 'requirements' | 'fees' | 'processing' | 'offices' | 'general';
}

export const FAQ_DATABASE: FAQItem[] = [
  {
    id: '1',
    question: 'What documents do I need for a first-time ID application?',
    answer:
      'For first-time applications, you need: Birth certificate, Proof of residence, Passport-size photo, and Parent/Guardian ID (for minors under 18).',
    keywords: [
      'documents',
      'requirements',
      'first-time',
      'need',
      'birth certificate',
    ],
    category: 'requirements',
  },
  {
    id: '2',
    question: 'How much does it cost to get a national ID?',
    answer:
      'First-time applications are FREE. Renewals cost $2 USD. Replacements cost $5 USD. Payment accepted via bank card, EcoCash, or Innbucks.',
    keywords: ['cost', 'fee', 'price', 'money', 'payment'],
    category: 'fees',
  },
  {
    id: '3',
    question: 'How long does it take to process an ID application?',
    answer:
      'Processing times: First-time applications: 14-21 working days, Renewals: 7-14 working days, Replacements: 10-14 working days. You will receive SMS updates.',
    keywords: ['time', 'long', 'process', 'duration', 'days'],
    category: 'processing',
  },
  {
    id: '4',
    question: 'Where are the ID offices located?',
    answer:
      'Main offices: Harare Central (123 Nelson Mandela Ave), Borrowdale (Borrowdale Shopping Centre), Bulawayo Central (456 Fife Street), and offices in Mutare, Gweru, Masvingo. Hours: Monday-Friday, 8:00 AM - 4:30 PM.',
    keywords: ['office', 'location', 'where', 'address', 'hours'],
    category: 'offices',
  },
  {
    id: '5',
    question: 'What do I need for ID renewal?',
    answer:
      'For renewals, you need: Current or expired ID, Passport-size photo, and Proof of residence (only if your address has changed).',
    keywords: ['renewal', 'renew', 'expired', 'current id'],
    category: 'requirements',
  },
  {
    id: '6',
    question: 'What documents are needed for ID replacement?',
    answer:
      'For replacements (lost/stolen), you need: Police report, Affidavit, Passport-size photo, and Proof of residence.',
    keywords: ['replacement', 'lost', 'stolen', 'police report'],
    category: 'requirements',
  },
];

export const APPLICATION_FEES = {
  'first-time': 0,
  renewal: 2,
  replacement: 5,
};

export const PROCESSING_TIMES = {
  'first-time': '14-21 working days',
  renewal: '7-14 working days',
  replacement: '10-14 working days',
};

export const REQUIRED_DOCUMENTS = {
  'first-time': ['birthCertificate', 'proofOfResidence', 'photo'],
  renewal: ['previousId', 'photo'],
  replacement: ['policeReport', 'photo', 'proofOfResidence'],
};
