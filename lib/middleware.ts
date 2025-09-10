// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { getToken } from 'next-auth/jwt';

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Get token from cookies or Authorization header
  const token =
    request.cookies.get('auth-token')?.value ||
    request.cookies.get('token')?.value ||
    request.headers.get('authorization')?.replace('Bearer ', '') ||
    '';

  // Try to get NextAuth session token
  const nextAuthToken = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  // Protected staff routes - require staff or admin role
  const staffRoutes = [
    '/staff/dashboard',
    '/staff/appointments',
    '/staff/applications',
    '/staff/qr-scanner',
    '/admin',
  ];

  // Protected citizen routes
  const citizenRoutes = [
    '/dashboard',
    '/api/qr-code/generate',
    '/api/digital-id',
  ];

  // API routes that require authentication
  const protectedApiRoutes = [
    '/api/qr-code/generate',
    '/api/staff/generate-qr',
    '/api/admin',
  ];

  // Check staff routes
  if (staffRoutes.some((route) => path.startsWith(route))) {
    const payload = verifyToken(token);

    // Check if user has staff or admin role using NextAuth token
    if (
      !nextAuthToken ||
      (nextAuthToken.role !== 'staff' && nextAuthToken.role !== 'admin')
    ) {
      const loginUrl = new URL('/auth/staff-login', request.url);
      loginUrl.searchParams.set('from', path);
      loginUrl.searchParams.set('error', 'access_denied');
      return NextResponse.redirect(loginUrl);
    }
  }

  // Check citizen routes
  if (citizenRoutes.some((route) => path.startsWith(route))) {
    const payload = verifyToken(token);
    if (!payload && !nextAuthToken) {
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('from', path);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Check protected API routes
  if (protectedApiRoutes.some((route) => path.startsWith(route))) {
    const payload = verifyToken(token);
    if (!payload && !nextAuthToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Additional role check for staff API routes
    if (path.startsWith('/api/staff/') || path.startsWith('/api/admin/')) {
      if (
        nextAuthToken &&
        nextAuthToken.role !== 'staff' &&
        nextAuthToken.role !== 'admin'
      ) {
        return NextResponse.json(
          { error: 'Access denied. Staff permissions required.' },
          { status: 403 }
        );
      }
    }
  }

  return NextResponse.next();
}
export { default } from 'next-auth/middleware';

export const config = {
  matcher: [
    '/staff/:path*',
    '/admin/:path*',
    '/dashboard/:path*',
    '/api/staff/:path*',
    '/api/admin/:path*',
    '/api/qr-code/:path*',
    '/api/digital-id/:path*',
  ],
};
