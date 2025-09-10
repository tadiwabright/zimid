'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Home,
  FileText,
  Calendar,
  Users,
  BarChart3,
  QrCode,
  Shield,
  Settings,
  Menu,
  X,
  User,
  LogOut,
} from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import { cn } from '@/lib/utils';

const staffNavigation = [
  { name: 'Dashboard', href: '/staff/dashboard', icon: Home },
  { name: 'Applications', href: '/staff/applications', icon: FileText },
  { name: 'Appointments', href: '/staff/appointments', icon: Calendar },
  { name: 'Analytics', href: '/staff/analytics', icon: BarChart3 },
  { name: 'QR Scanner', href: '/staff/qr-scanner', icon: QrCode },
  { name: 'Verify ID', href: '/staff/verify', icon: Shield },
];

export function StaffLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();

  const handleSignOut = async () => {
    await signOut({ redirect: false });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Fixed Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo and close button */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 bg-white">
            <Link
              href="/staff/dashboard"
              className="flex items-center space-x-3"
            >
              <div className="w-8 h-8 bg-zim-green rounded-full flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-zim-black">
                  eID Portal
                </span>
                <span className="text-xs text-zim-green font-medium">
                  Staff Portal
                </span>
              </div>
            </Link>
            <button
              className="lg:hidden text-gray-500 hover:text-gray-700"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Navigation - Fixed height with proper scrolling */}
          <nav className="flex-1 overflow-y-auto py-4 px-3 bg-white">
            <div className="space-y-1">
              {staffNavigation.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== '/staff/dashboard' &&
                    pathname?.startsWith(item.href));
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      'flex items-center px-3 py-3 text-sm font-medium rounded-md transition-colors',
                      isActive
                        ? 'bg-zim-green/10 text-zim-green border-l-4 border-zim-green'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-zim-green'
                    )}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon
                      className={cn(
                        'w-5 h-5 mr-3',
                        isActive ? 'text-zim-green' : 'text-gray-500'
                      )}
                    />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* User Profile Section - Fixed at bottom */}
          <div className="p-4 border-t border-gray-200 bg-gray-50 flex-shrink-0">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-zim-green/10 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-zim-green" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {session?.user?.name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {session?.user?.email}
                </p>
                <p className="text-xs text-zim-green font-medium">
                  Staff Member
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-gray-600 hover:text-zim-red hover:bg-red-50"
              onClick={handleSignOut}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content area with proper margin for fixed sidebar */}
      <div className="lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-10 bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6">
            <button
              className="lg:hidden text-gray-500 hover:text-gray-700"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex-1 lg:hidden"></div>

            <div className="flex items-center space-x-4">
              <div className="hidden sm:block">
                <div className="w-20 h-1 bg-gradient-to-r from-zim-green via-zim-yellow to-zim-red rounded-full"></div>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="min-h-screen bg-gray-50 p-4 sm:p-6">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
