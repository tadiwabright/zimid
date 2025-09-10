import { z } from 'zod';

// User validation schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  type: z.enum(['citizen', 'staff']).optional(),
});

export const registerSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
           'Password must contain uppercase, lowercase, number and special character'),
  phoneNumber: z.string().regex(/^\+263\d{9}$/, 'Invalid Zimbabwe phone number format'),
});

// Application validation schemas
export const personalInfoSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  middleName: z.string().optional(),
  lastName: z.string().min(2, 'Last name is required'),
  maidenName: z.string().optional(),
  alias: z.string().optional(),
  gender: z.enum(['male', 'female'], { required_error: 'Gender is required' }),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
  placeOfBirth: z.string().min(2, 'Place of birth is required'),
  nationality: z.string().min(2, 'Nationality is required'),
  phoneNumber: z.string().regex(/^\+263\d{9}$/, 'Invalid phone number format'),
  email: z.string().email('Invalid email address'),
  currentAddress: z.string().min(10, 'Current address is required'),
  permanentAddress: z.string().min(10, 'Permanent address is required'),
  relativeFullName: z.string().optional(),
  relationship: z.string().optional(),
  relativeIdNumber: z.string().optional(),
});

export const applicationSchema = z.object({
  type: z.enum(['first-time', 'renewal', 'replacement'], { 
    required_error: 'Application type is required' 
  }),
  personalInfo: personalInfoSchema,
  selectedOffice: z.string().min(1, 'Please select an office'),
});

// Payment validation schemas
export const cardPaymentSchema = z.object({
  applicationId: z.string().uuid('Invalid application ID'),
  method: z.literal('card'),
  amount: z.number().positive('Amount must be positive'),
  currency: z.string().length(3, 'Invalid currency code'),
  cardDetails: z.object({
    number: z.string().regex(/^\d{16}$/, 'Invalid card number'),
    expiry: z.string().regex(/^\d{2}\/\d{2}$/, 'Invalid expiry date (MM/YY)'),
    cvv: z.string().regex(/^\d{3,4}$/, 'Invalid CVV'),
    name: z.string().min(2, 'Cardholder name is required'),
  }),
});

export const mobilePaymentSchema = z.object({
  applicationId: z.string().uuid('Invalid application ID'),
  method: z.enum(['ecocash', 'innbucks']),
  amount: z.number().positive('Amount must be positive'),
  currency: z.string().length(3, 'Invalid currency code'),
  mobileDetails: z.object({
    phoneNumber: z.string().regex(/^\+263\d{9}$/, 'Invalid phone number format'),
  }),
});

// OCR validation schemas
export const ocrProcessSchema = z.object({
  documentType: z.enum(['birth-certificate', 'proof-of-residence', 'lost-id-copy', 'additional-docs']),
  file: z.instanceof(File)
    .refine((file) => file.size <= 5 * 1024 * 1024, 'File size must be less than 5MB')
    .refine(
      (file) => ['image/jpeg', 'image/png', 'application/pdf'].includes(file.type),
      'File must be JPEG, PNG, or PDF'
    ),
});

// Admin validation schemas
export const updateApplicationStatusSchema = z.object({
  id: z.string().uuid('Invalid application ID'),
  status: z.enum(['pending', 'under-review', 'approved', 'rejected', 'completed']),
  notes: z.string().optional(),
  staffId: z.string().uuid('Invalid staff ID'),
});

export const createStaffSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  role: z.enum(['officer', 'manager', 'admin']),
  officeId: z.string().optional(),
});

// Utility validation functions
export const validateZimbabweId = (id: string): boolean => {
  // Zimbabwe ID format: XX-XXXXXXX-X-XX
  const regex = /^\d{2}-\d{7}-[A-Z]-\d{2}$/;
  return regex.test(id);
};

export const validateAge = (dateOfBirth: string): boolean => {
  const birthDate = new Date(dateOfBirth);
  const today = new Date();
  const age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    return age - 1 >= 16;
  }
  
  return age >= 16;
};

export const validateFileType = (file: File, allowedTypes: string[]): boolean => {
  return allowedTypes.includes(file.type);
};

export const validateFileSize = (file: File, maxSizeMB: number): boolean => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return file.size <= maxSizeBytes;
};

// Type exports for TypeScript
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type PersonalInfoInput = z.infer<typeof personalInfoSchema>;
export type ApplicationInput = z.infer<typeof applicationSchema>;
export type CardPaymentInput = z.infer<typeof cardPaymentSchema>;
export type MobilePaymentInput = z.infer<typeof mobilePaymentSchema>;
export type OCRProcessInput = z.infer<typeof ocrProcessSchema>;
export type UpdateApplicationStatusInput = z.infer<typeof updateApplicationStatusSchema>;
export type CreateStaffInput = z.infer<typeof createStaffSchema>;
