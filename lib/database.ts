import { Pool } from 'pg';
import { neon, NeonQueryFunction } from '@neondatabase/serverless';
// Database schema and connection utilities
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: 'citizen' | 'staff' | 'admin';
  createdAt: Date;
  updatedAt: Date;
  isVerified: boolean;
  active: boolean;
  accountLockedUntil?: Date;
  failedLoginAttempts?: number;
}

export interface Application {
  id: string;
  userId: string;
  type: 'first-time' | 'renewal' | 'replacement';
  status:
    | 'submitted'
    | 'under-review'
    | 'approved'
    | 'biometric-pending'
    | 'completed'
    | 'rejected';
  personalInfo: {
    firstName: string;
    middleName?: string;
    lastName: string;
    maidenName?: string;
    alias?: string;
    gender: string;
    dateOfBirth: string;
    placeOfBirth: string;
    nationality: string;
    phoneNumber: string;
    email: string;
    currentAddress: string;
    permanentAddress?: string;
    relativeFullName?: string;
    relationship?: string;
    relativeIdNumber?: string;
  };
  documents: {
    birthCertificate?: string;
    proofOfResidence?: string;
    previousId?: string;
    policeReport?: string;
  };
  selectedOffice: string;
  submittedAt: Date;
  updatedAt: Date;
  estimatedCompletion?: Date;
  digitalIdGenerated: boolean;
}

export interface Appointment {
  id: string;
  userId: string;
  applicationId: string;
  officeId: string;
  date: string;
  time: string;
  type: 'biometric' | 'collection' | 'verification';
  status: 'confirmed' | 'completed' | 'cancelled' | 'rescheduled';
  createdAt: Date;
  updatedAt: Date;
}

export interface Office {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  services: string[];
  isActive: boolean;
}

// Add connection test function to lib/database.ts
export async function testConnection() {
  try {
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    return true;
  } catch (error) {
    console.error('Database connection error:', error);
    return false;
  }
}

// Database connection with fallback for development
// Initialize database connections
let pool: Pool;
let neonSql: NeonQueryFunction<false, false>;

try {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl:
      process.env.NODE_ENV === 'production'
        ? {
            rejectUnauthorized: false,
          }
        : false,
    max: 15,
    connectionTimeoutMillis: 8000,
    idleTimeoutMillis: 20000,
    statement_timeout: 15000,
  });

  neonSql = neon(process.env.DATABASE_URL);
} catch (error) {
  console.error('Database initialization error:', error);
  throw error;
}

// Helper function for pool queries
export async function query(text: string, params?: unknown[]) {
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result;
  } finally {
    client.release();
  }
}

// Export db as an alias for query for backward compatibility
export const db = { query };

export { pool, neonSql as sql };
