'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Menu,
  X,
  Shield,
  User,
  Settings,
  Home,
  FileText,
  Building2,
  HelpCircle,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/services', label: 'Services', icon: FileText },
  { href: '/requirements', label: 'Requirements', icon: FileText },
  { href: '/offices', label: 'Offices', icon: Building2 },
  { href: '/help', label: 'Help', icon: HelpCircle },
];

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { user, signOut, loading } = useAuth();
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Simplified click handler for closing mobile menu
  const handleLinkClick = () => {
    setIsMenuOpen(false);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setIsMenuOpen(false);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  // Function to get the correct dashboard URL based on user role
  const getDashboardUrl = () => {
    if (!user?.role) return '/dashboard';

    switch (user.role) {
      case 'staff':
      case 'admin':
        return '/staff/dashboard';
      case 'citizen':
      default:
        return '/dashboard';
    }
  };

  // Function to get dashboard button text based on user role
  const getDashboardText = () => {
    if (!user?.role) return 'Dashboard';

    switch (user.role) {
      case 'staff':
      case 'admin':
        return 'Staff Dashboard';
      case 'citizen':
      default:
        return 'My Dashboard';
    }
  };

  if (!mounted) {
    return (
      <header className="bg-zim-green shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md">
                <Shield className="w-7 h-7 text-zim-green" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Zimbabwe eID</h1>
                <p className="text-xs text-gray-100">
                  National Identity Portal
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-zim-green shadow-xl sticky top-0 z-50 border-b border-zim-green/20">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center space-x-3 hover:opacity-90 transition-opacity duration-200"
            onClick={handleLinkClick}
          >
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-shadow duration-200">
              <Shield className="w-7 h-7 text-zim-green" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Zimbabwe eID</h1>
              <p className="text-xs text-gray-100">National Identity Portal</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
                    isActive
                      ? 'bg-white/20 text-white shadow-md'
                      : 'text-white/90 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Auth Section */}
          <div className="hidden lg:flex items-center space-x-3">
            {loading ? (
              <div className="w-20 h-9 bg-white/20 rounded-md animate-pulse" />
            ) : user ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 px-3 py-2 bg-white/10 rounded-lg">
                  <div className="w-7 h-7 bg-white rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-zim-green" />
                  </div>
                  <span className="text-white text-sm font-medium">
                    {user.email?.split('@')[0] || 'User'}
                  </span>
                </div>
                <Link href={getDashboardUrl()}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-white/30 text-white hover:bg-white hover:text-zim-green bg-transparent border-2 font-medium transition-all duration-200"
                  >
                    {getDashboardText()}
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20 font-medium transition-all duration-200"
                  onClick={handleSignOut}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link href="/auth/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="sign-in-button font-medium"
                  >
                    Sign In
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button
                    className="bg-white hover:bg-gray-100 text-zim-green font-medium shadow-md hover:shadow-lg transition-all duration-200"
                    size="sm"
                  >
                    Register
                  </Button>
                </Link>
                <Link href="/auth/staff-login">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white hover:bg-white/20 font-medium transition-all duration-200"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Staff Portal
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden text-white p-2 rounded-lg hover:bg-white/10 transition-colors duration-200"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-white/20 bg-zim-green/95 backdrop-blur-sm">
            <nav className="py-4 space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg mx-4 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'text-white/90 hover:text-white hover:bg-white/10'
                    }`}
                    onClick={handleLinkClick}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <div className="pt-4 mt-4 border-t border-white/20 mx-4">
                {loading ? (
                  <div className="space-y-2">
                    <div className="w-full h-10 bg-white/20 rounded-lg animate-pulse" />
                    <div className="w-full h-10 bg-white/20 rounded-lg animate-pulse" />
                  </div>
                ) : user ? (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 px-3 py-2 bg-white/10 rounded-lg mb-3">
                      <div className="w-7 h-7 bg-white rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-zim-green" />
                      </div>
                      <span className="text-white text-sm font-medium">
                        {user.email?.split('@')[0] || 'User'}
                      </span>
                    </div>
                    <Link href={getDashboardUrl()} onClick={handleLinkClick}>
                      <Button
                        variant="outline"
                        className="w-full border-white/30 text-white hover:bg-white hover:text-zim-green bg-transparent border-2 font-medium"
                      >
                        {getDashboardText()}
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      className="w-full text-white hover:bg-white/20 font-medium justify-start"
                      onClick={handleSignOut}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Link href="/auth/login" onClick={handleLinkClick}>
                      <Button
                        variant="ghost"
                        className="w-full sign-in-button font-medium"
                      >
                        Sign In
                      </Button>
                    </Link>
                    <Link href="/auth/register" onClick={handleLinkClick}>
                      <Button className="w-full bg-white hover:bg-gray-100 text-zim-green font-medium">
                        Register
                      </Button>
                    </Link>
                    <Link href="/auth/staff-login" onClick={handleLinkClick}>
                      <Button
                        variant="ghost"
                        className="w-full text-white hover:bg-white/20 font-medium justify-start"
                      >
                        <Settings className="w-4 h-4 mr-2" />
                        Staff Portal
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
