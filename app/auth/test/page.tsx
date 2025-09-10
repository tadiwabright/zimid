'use client';

import { useSession, signIn, signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AuthTestPage() {
  const { data: session, status } = useSession();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Authentication Test Page</CardTitle>
          <CardDescription>
            This page helps debug authentication issues
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-medium mb-2">Session Status:</h3>
            <div className="p-3 bg-gray-100 rounded-lg">
              <pre className="text-sm">
                Status: {status}
                Session exists: {session ? 'Yes' : 'No'}
                {session && `
User: ${JSON.stringify(session.user, null, 2)}`}
              </pre>
            </div>
          </div>

          <div className="space-y-2">
            {!session && (
              <Button onClick={() => signIn()} className="w-full">
                Sign In
              </Button>
            )}
            
            {session && (
              <>
                <Button onClick={() => signOut()} variant="outline" className="w-full">
                  Sign Out
                </Button>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-4">
                  <Button 
                    onClick={() => window.location.href = '/dashboard'}
                    variant="outline"
                    size="sm"
                  >
                    Citizen Dashboard
                  </Button>
                  <Button 
                    onClick={() => window.location.href = '/staff/dashboard'}
                    variant="outline"
                    size="sm"
                  >
                    Staff Dashboard
                  </Button>
                  <Button 
                    onClick={() => window.location.href = '/admin/dashboard'}
                    variant="outline"
                    size="sm"
                  >
                    Admin Dashboard
                  </Button>
                </div>
              </>
            )}
          </div>

          <div className="text-sm text-gray-600">
            <p><strong>How to use:</strong></p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Check if you're logged in and what role you have</li>
              <li>Use the Sign In button if not authenticated</li>
              <li>Try accessing different dashboards based on your role</li>
              <li>Check the session data for any issues</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
