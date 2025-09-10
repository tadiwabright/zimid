import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Testing session retrieval...');
    const session = await getServerSession(authOptions);

    return NextResponse.json({
      success: true,
      hasSession: !!session,
      hasUser: !!session?.user,
      userRole: session?.user?.role,
      userId: session?.user?.id,
      userEmail: session?.user?.email,
    });
  } catch (error) {
    console.error('❌ Error in test session:', error);
    return NextResponse.json(
      {
        error: 'Session test failed',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
