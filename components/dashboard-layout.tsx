'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Home,
  FileText,
  Calendar,
  Download,
  MapPin,
  HelpCircle,
  Settings,
  Menu,
  X,
  Shield,
  User,
  LogOut,
  QrCode,
} from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'Applications', href: '/dashboard/applications', icon: FileText },
  { name: 'Apply for ID', href: '/dashboard/apply', icon: FileText },
  { name: 'Appointments', href: '/dashboard/appointments', icon: Calendar },
  { name: 'Digital ID', href: '/dashboard/digital-id', icon: Download },
  { name: 'QR Codes', href: '/dashboard/qr-codes', icon: QrCode },
  { name: 'Offices', href: '/offices', icon: MapPin },
  { name: 'Help', href: '/help', icon: HelpCircle },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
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
          'fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-white to-gray-50/80 shadow-xl border-r border-gray-200/60 transform transition-transform duration-300 ease-in-out lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo and close button */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200/60 bg-white/80 backdrop-blur-sm">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="w-9 h-9 bg-gradient-to-br from-zim-green to-zim-green/80 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-lg font-bold text-zim-black group-hover:text-zim-green transition-colors">
                  eID Portal
                </span>
                <div className="h-0.5 w-full bg-gradient-to-r from-zim-green via-zim-yellow to-zim-red rounded-full opacity-80"></div>
              </div>
            </Link>
            <button
              className="lg:hidden text-gray-500 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-6 px-4">
            <div className="space-y-2">
              {navigation.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== '/dashboard' &&
                    pathname?.startsWith(item.href));
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      'group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 relative overflow-hidden',
                      isActive
                        ? 'bg-gradient-to-r from-zim-green/10 to-zim-green/5 text-zim-green shadow-sm border border-zim-green/20'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-zim-green hover:shadow-sm'
                    )}
                    onClick={() => setSidebarOpen(false)}
                  >
                    {isActive && (
                      <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-zim-green to-zim-green/60 rounded-r-full"></div>
                    )}
                    <item.icon
                      className={cn(
                        'w-5 h-5 mr-3 transition-colors',
                        isActive
                          ? 'text-zim-green'
                          : 'text-gray-500 group-hover:text-zim-green'
                      )}
                    />
                    <span className="flex-1">{item.name}</span>
                    {isActive && (
                      <div className="w-2 h-2 bg-zim-green rounded-full animate-pulse"></div>
                    )}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* User Profile Section */}
          <div className="p-4 border-t border-gray-200/60 bg-gradient-to-r from-gray-50 to-white/80 backdrop-blur-sm">
            <div className="flex items-center space-x-3 mb-4 p-3 bg-white/60 rounded-xl border border-gray-200/40 shadow-sm">
              <div className="w-12 h-12 bg-gradient-to-br from-zim-green/20 to-zim-green/10 rounded-xl flex items-center justify-center border border-zim-green/20">
                <User className="w-6 h-6 text-zim-green" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {session?.user?.name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {session?.user?.email}
                </p>
                <div className="mt-1">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-green-100 text-green-800">
                    Citizen
                  </span>
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-gray-600 hover:text-zim-red hover:bg-red-50/80 rounded-lg transition-colors"
              onClick={handleSignOut}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content area with margin to clear fixed sidebar */}
      <div className="lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-200/60">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6">
            <button
              className="lg:hidden text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex-1 lg:hidden"></div>

            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex items-center space-x-2">
                <span className="text-xs font-medium text-gray-500">
                  Zimbabwe eID Portal
                </span>
                <div className="w-24 h-1.5 bg-gradient-to-r from-zim-green via-zim-yellow to-zim-red rounded-full shadow-sm"></div>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100/90">
          <div className="p-4 sm:p-6">
            <div className="max-w-7xl mx-auto">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
