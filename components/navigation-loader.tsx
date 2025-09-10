'use client';

import { Loader2 } from 'lucide-react';

interface NavigationLoaderProps {
  isVisible: boolean;
}

export function NavigationLoader({ isVisible }: NavigationLoaderProps) {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 shadow-xl flex items-center space-x-3">
        <Loader2 className="w-6 h-6 animate-spin text-zim-green" />
        <span className="text-zim-black font-medium">Loading...</span>
      </div>
    </div>
  );
}
