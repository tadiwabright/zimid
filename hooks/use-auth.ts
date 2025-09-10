'use client';

import { useSession, signIn, signOut } from 'next-auth/react';

export function useAuth() {
  const { data: session, status } = useSession();

  return {
    user: session?.user || null,
    loading: status === 'loading',
    signIn: (email: string, password: string) =>
      signIn('credentials', { email, password }),
    signOut: () => signOut(),
    isAuthenticated: !!session?.user,
  };
}
