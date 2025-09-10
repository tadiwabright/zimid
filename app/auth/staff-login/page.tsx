'use client';

import type React from 'react';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Shield,
  Mail,
  Lock,
  ArrowLeft,
  Award,
  Star,
  Sparkles,
  Eye,
  EyeOff,
  CheckCircle,
  UserCheck,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export default function StaffLoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: '',
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.email || !formData.password || !formData.role) {
        throw new Error('Please fill in all fields');
      }

      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        role: formData.role,
        redirect: false,
      });

      if (result?.error) {
        throw new Error(result.error);
      }

      if (result?.ok) {
        toast({
          title: 'Success',
          description: 'Welcome to the staff portal!',
        });

        // Redirect based on role
        if (formData.role === 'admin') {
          router.push('/admin/dashboard');
        } else {
          router.push('/staff/dashboard');
        }
      } else {
        throw new Error('Authentication failed');
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Invalid credentials or missing information';
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-zim-green/5 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2, ease: 'easeOut' }}
          className="absolute top-20 right-20 w-64 h-64 bg-gradient-to-br from-zim-green/10 to-zim-yellow/10 rounded-full blur-3xl"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2.5, ease: 'easeOut', delay: 0.3 }}
          className="absolute bottom-20 left-20 w-80 h-80 bg-gradient-to-tr from-zim-yellow/10 to-zim-green/10 rounded-full blur-3xl"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 3, ease: 'easeOut', delay: 0.6 }}
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-bl from-zim-green/5 to-zim-yellow/5 rounded-full blur-3xl"
        />
      </div>

      {/* Professional Back Button */}
      <motion.div
        className="absolute top-6 left-6 z-20"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <Link
          href="/"
          className="group inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/90 backdrop-blur-sm border border-gray-200 hover:border-zim-green/30 hover:bg-zim-green/5 transition-all duration-300 shadow-lg hover:shadow-xl"
        >
          <ArrowLeft className="w-4 h-4 text-gray-600 group-hover:text-zim-green transition-colors duration-300" />
          <span className="text-sm font-medium text-gray-600 group-hover:text-zim-green transition-colors duration-300">
            Back to Home
          </span>
        </Link>
      </motion.div>

      <div className="relative z-10 flex items-center justify-center min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        <motion.div
          className="max-w-md w-full space-y-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Header Section */}
          <motion.div className="text-center" variants={itemVariants}>
            {/* Government Badge */}
            <div className="bg-gradient-to-r from-zim-green to-zim-green/80 text-white px-6 py-3 rounded-full flex items-center gap-2 shadow-lg border border-zim-green/20 max-w-fit mx-auto mb-6">
              <Award className="w-5 h-5" />
              <span className="text-sm font-semibold">
                Zimbabwe Staff Portal
              </span>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-3 h-3 fill-zim-yellow text-zim-yellow"
                  />
                ))}
              </div>
            </div>

            <div className="w-20 h-20 bg-gradient-to-br from-zim-green to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
              <UserCheck className="w-10 h-10 text-white" />
            </div>

            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-zim-green via-zim-green to-emerald-700 bg-clip-text text-transparent">
                Staff Portal
              </h2>
              <motion.div
                className="absolute -top-2 -right-4"
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              >
                <Sparkles className="w-6 h-6 text-zim-yellow" />
              </motion.div>
            </div>

            <p className="text-lg text-gray-600 leading-relaxed mb-2">
              Access the Zimbabwe eID staff system
            </p>
            <p className="text-sm text-gray-500">
              Need staff access?{' '}
              <Link
                href="/contact"
                className="font-medium text-zim-green hover:text-zim-green/80 transition-colors duration-200"
              >
                Contact Administrator
              </Link>
            </p>
          </motion.div>

          {/* Staff Login Form */}
          <motion.div variants={itemVariants}>
            <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-zim-green/5 to-zim-yellow/5 border-b">
                <CardTitle className="text-center text-xl text-zim-black flex items-center justify-center gap-2">
                  <Shield className="w-6 h-6 text-zim-green" />
                  Staff Authentication
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Role Selection */}
                  <div className="space-y-2">
                    <Label
                      htmlFor="role"
                      className="text-sm font-medium text-gray-700"
                    >
                      Staff Role
                    </Label>
                    <Select
                      value={formData.role}
                      onValueChange={(value) =>
                        setFormData({ ...formData, role: value })
                      }
                    >
                      <SelectTrigger className="focus:ring-2 focus:ring-zim-green/20 focus:border-zim-green transition-all duration-200">
                        <SelectValue placeholder="Select your role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="staff">Registry Staff</SelectItem>
                        <SelectItem value="supervisor">Supervisor</SelectItem>
                        <SelectItem value="admin">
                          System Administrator
                        </SelectItem>
                        <SelectItem value="manager">Office Manager</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Email Field */}
                  <div className="space-y-2">
                    <Label
                      htmlFor="email"
                      className="text-sm font-medium text-gray-700"
                    >
                      Staff Email Address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="staff@zimeid.gov.zw"
                        className="pl-10 focus:ring-2 focus:ring-zim-green/20 focus:border-zim-green transition-all duration-200"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>

                  {/* Password Field */}
                  <div className="space-y-2">
                    <Label
                      htmlFor="password"
                      className="text-sm font-medium text-gray-700"
                    >
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        className="pl-10 pr-10 focus:ring-2 focus:ring-zim-green/20 focus:border-zim-green transition-all duration-200"
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({ ...formData, password: e.target.value })
                        }
                        required
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Forgot Password Link */}
                  <div className="flex items-center justify-between">
                    <div className="text-sm">
                      <Link
                        href="/auth/forgot-password"
                        className="text-zim-green hover:text-zim-green/80 font-medium transition-colors duration-200"
                      >
                        Forgot your password?
                      </Link>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 text-lg font-medium transition-all duration-300 shadow-lg hover:shadow-xl"
                    variant="default"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Signing in...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5" />
                        Sign In to Staff Portal
                      </div>
                    )}
                  </Button>
                </form>

                {/* Contact Admin Link */}
                <div className="mt-8 text-center">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-200"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">
                        Need staff access?
                      </span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Link
                      href="/contact"
                      className="text-zim-green hover:text-zim-green/80 font-medium text-lg transition-colors duration-200 flex items-center justify-center gap-2"
                    >
                      Contact System Administrator
                      <ArrowLeft className="w-4 h-4 rotate-180" />
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Security Notice */}
          <motion.div variants={itemVariants}>
            <Card className="bg-gradient-to-r from-zim-green/5 via-white to-zim-yellow/5 rounded-lg border">
              <CardContent className="p-6">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Shield className="w-5 h-5 text-zim-green" />
                  <span className="font-semibold text-gray-700">
                    Secure Access
                  </span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed text-center">
                  This is a secure government system. All activities are logged
                  and monitored. Unauthorized access is strictly prohibited and
                  will be prosecuted to the full extent of the law.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
