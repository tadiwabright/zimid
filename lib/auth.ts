import bcrypt from 'bcryptjs';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { sql } from './database';
import type { User } from './database';
import { v4 as uuidv4 } from 'uuid';
import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';

interface SessionData {
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    isVerified?: boolean;
  };
}

interface CustomJwtPayload extends JwtPayload {
  userId: string;
}

export async function getSession(): Promise<SessionData> {
  const cookieStore = await cookies();
  const session = await getIronSession<SessionData>(cookieStore, {
    password: process.env.SESSION_SECRET!,
    cookieName: 'eid-portal-session',
    cookieOptions: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      httpOnly: true,
    },
  });
  return session;
}

const JWT_SECRET =
  process.env.JWT_SECRET || 'fallback-secret-key-for-development';
if (
  process.env.NODE_ENV === 'production' &&
  JWT_SECRET === 'fallback-secret-key-for-development'
) {
  throw new Error('JWT_SECRET must be set in production environment');
}

export async function hashPassword(password: string): Promise<string> {
  if (!password) throw new Error('Password is required');
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  if (!password || !hashedPassword) return false;
  return bcrypt.compare(password, hashedPassword);
}

export function generateToken(userId: string): string {
  if (!userId) throw new Error('User ID is required');
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): CustomJwtPayload | null {
  if (!token) return null;
  try {
    // Remove "Bearer " prefix if present
    const cleanToken = token.replace(/^Bearer\s+/i, '');
    return jwt.verify(cleanToken, JWT_SECRET) as CustomJwtPayload;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

export async function createUser(userData: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}): Promise<User> {
  const hashedPassword = await hashPassword(userData.password);
  const userId = uuidv4();

  try {
    const [user] = await sql`
      INSERT INTO users (
        id, email, password_hash, first_name, last_name, 
        phone, role, created_at, updated_at, is_verified
      )
      VALUES (
        ${userId}, 
        ${userData.email}, 
        ${hashedPassword}, 
        ${userData.firstName}, 
        ${userData.lastName}, 
        ${userData.phone || null}, 
        'citizen', 
        NOW(), 
        NOW(), 
        false
      )
      RETURNING 
        id, 
        email, 
        first_name as "firstName", 
        last_name as "lastName", 
        phone, 
        role, 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        is_verified as "isVerified"
    `;

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone || '',
      role: user.role as User['role'],
      createdAt: new Date(user.createdAt),
      updatedAt: new Date(user.updatedAt),
      isVerified: user.isVerified,
      active: true, // Default to true if not in DB
    };
  } catch (error) {
    console.error('Database error in createUser:', error);
    if (error instanceof Error && error.message.includes('unique constraint')) {
      throw new Error('Email already exists');
    }
    throw new Error('Failed to create user');
  }
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<User | null> {
  try {
    const [user] = await sql`
      SELECT 
        id, 
        email, 
        password_hash, 
        first_name as "firstName", 
        last_name as "lastName", 
        phone, 
        role, 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        is_verified as "isVerified"
      FROM users 
      WHERE email = ${email}
    `;

    if (!user) return null;

    const isValid = await verifyPassword(password, user.password_hash);
    if (!isValid) return null;

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone || '',
      role: user.role as User['role'],
      createdAt: new Date(user.createdAt),
      updatedAt: new Date(user.updatedAt),
      isVerified: user.isVerified,
      active: true, // Default to true if not in DB
    };
  } catch (error) {
    console.error('Database error in authenticateUser:', error);
    return null;
  }
}

export async function getUserById(userId: string): Promise<User | null> {
  try {
    const [user] = await sql`
      SELECT 
        id, 
        email, 
        first_name as "firstName", 
        last_name as "lastName", 
        phone, 
        role, 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        is_verified as "isVerified"
      FROM users 
      WHERE id = ${userId}
    `;

    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone || '',
      role: user.role as User['role'],
      createdAt: new Date(user.createdAt),
      updatedAt: new Date(user.updatedAt),
      isVerified: user.isVerified,
      active: true, // Default to true if not in DB
    };
  } catch (error) {
    console.error('Database error in getUserById:', error);
    return null;
  }
}

export async function verifyStaffUser(token: string | null): Promise<boolean> {
  if (!token) return false;

  try {
    const payload = verifyToken(token);
    if (!payload) return false;

    const user = await getUserById(payload.userId);
    return user?.role === 'staff' || user?.role === 'admin';
  } catch (error) {
    console.error('Error verifying staff user:', error);
    return false;
  }
}
