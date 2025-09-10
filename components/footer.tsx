import Link from 'next/link';
import { Shield, Mail, Phone, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-zim-black text-white py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-zim-green rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Zimbabwe eID Portal</h3>
                <p className="text-sm text-gray-300">
                  National Identity Services
                </p>
              </div>
            </div>
            <p className="text-gray-300 mb-4 max-w-md">
              The official digital platform for Zimbabwe National Identity Card
              services. Secure, efficient, and accessible to all citizens.
            </p>
            <div className="w-20 h-1 zim-flag-gradient"></div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-zim-yellow">
              Quick Links
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/services"
                  className="text-gray-300 hover:text-zim-green transition-colors"
                >
                  Services
                </Link>
              </li>
              <li>
                <Link
                  href="/requirements"
                  className="text-gray-300 hover:text-zim-green transition-colors"
                >
                  Requirements
                </Link>
              </li>
              <li>
                <Link
                  href="/offices"
                  className="text-gray-300 hover:text-zim-green transition-colors"
                >
                  Office Locations
                </Link>
              </li>
              <li>
                <Link
                  href="/help"
                  className="text-gray-300 hover:text-zim-green transition-colors"
                >
                  Help & Support
                </Link>
              </li>
              <li>
                <Link
                  href="/help"
                  className="text-gray-300 hover:text-zim-green transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-zim-yellow">
              Contact Us
            </h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-zim-green" />
                <span className="text-gray-300">+263 4 123 4567</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-zim-green" />
                <span className="text-gray-300">support@eid.gov.zw</span>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="w-4 h-4 text-zim-green" />
                <span className="text-gray-300">Harare, Zimbabwe</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-300 text-sm">
              © 2024 Government of Zimbabwe. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link
                href="/help"
                className="text-gray-300 hover:text-zim-green text-sm transition-colors"
              >
                Terms of Service
              </Link>
              <Link
                href="/help"
                className="text-gray-300 hover:text-zim-green text-sm transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/help"
                className="text-gray-300 hover:text-zim-green text-sm transition-colors"
              >
                Accessibility
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
