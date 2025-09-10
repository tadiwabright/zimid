// app/staff/verify/page.tsx
'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

function OTPVerificationContent() {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const tempToken = searchParams.get('token');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempToken) {
      toast({
        title: 'Error',
        description: 'Invalid session',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/staff/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ otp, tempToken }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 410) {
          throw new Error('OTP has expired. Please request a new one.');
        }
        throw new Error(data.error || 'Verification failed');
      }

      // Store token and redirect to dashboard
      localStorage.setItem('token', data.token);

      toast({
        title: 'Success',
        description: `Welcome back, ${data.user.firstName}!`,
      });

      router.push('/staff/dashboard');
    } catch (error) {
      toast({
        title: 'Error',
        description:
          error instanceof Error ? error.message : 'Verification failed',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow">
        <h1 className="text-2xl font-bold text-center">OTP Verification</h1>
        <form className="space-y-6" onSubmit={handleVerify}>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Enter 6-digit OTP sent to your email
            </label>
            <Input
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              className="text-center text-2xl font-mono tracking-widest"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            />
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={loading || otp.length !== 6}
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function OTPVerificationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow">
            <h1 className="text-2xl font-bold text-center">OTP Verification</h1>
            <div className="text-center">Loading...</div>
          </div>
        </div>
      }
    >
      <OTPVerificationContent />
    </Suspense>
  );
}
