'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { signIn } from 'next-auth/react';
import {
  Shield,
  Mail,
  Lock,
  ArrowLeft,
  Award,
  Star,
  Sparkles,
  LogIn,
  Eye,
  EyeOff,
  CheckCircle,
} from 'lucide-react';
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

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        toast({
          title: 'Login Failed',
          description: result.error,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Success',
          description: 'Welcome back!',
        });
        router.push('/dashboard');
      }
    } catch {
      toast({
        title: 'Error',
        description: 'An unexpected error occurred',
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

      {/* Professional Back Button - Top Left Position */}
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
                Zimbabwe Government Portal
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
              <LogIn className="w-10 h-10 text-white" />
            </div>

            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-zim-green via-zim-green to-emerald-700 bg-clip-text text-transparent">
                Welcome Back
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
              Sign in to your Zimbabwe eID account
            </p>
            <p className="text-sm text-gray-500">
              Don&apos;t have an account?{' '}
              <Link
                href="/auth/register"
                className="font-medium text-zim-green hover:text-zim-green/80 transition-colors duration-200"
              >
                Create one here
              </Link>
            </p>
          </motion.div>

          {/* Login Form */}
          <motion.div variants={itemVariants}>
            <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-zim-green/5 to-zim-yellow/5 border-b">
                <CardTitle className="text-center text-xl text-zim-black flex items-center justify-center gap-2">
                  <Shield className="w-6 h-6 text-zim-green" />
                  Secure Login
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <form className="space-y-6" onSubmit={handleSubmit}>
                  {/* Email Field */}
                  <div className="space-y-2">
                    <Label
                      htmlFor="email"
                      className="text-sm font-medium text-gray-700"
                    >
                      Email address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        placeholder="Enter your email address"
                        className="pl-10 focus:ring-2 focus:ring-zim-green/20 focus:border-zim-green transition-all duration-200"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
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
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        placeholder="Enter your password"
                        className="pl-10 pr-10 focus:ring-2 focus:ring-zim-green/20 focus:border-zim-green transition-all duration-200"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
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
                        Sign in
                      </div>
                    )}
                  </Button>
                </form>

                {/* Register Link */}
                <div className="mt-8 text-center">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-200"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">
                        New to Zimbabwe eID?
                      </span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Link
                      href="/auth/register"
                      className="text-zim-green hover:text-zim-green/80 font-medium text-lg transition-colors duration-200 flex items-center justify-center gap-2"
                    >
                      Create an account
                      <ArrowLeft className="w-4 h-4 rotate-180" />
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Additional Info */}
          <motion.div className="text-center" variants={itemVariants}>
            <div className="bg-gradient-to-r from-zim-green/5 via-white to-zim-yellow/5 rounded-lg p-6 border">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Shield className="w-5 h-5 text-zim-green" />
                <span className="font-semibold text-gray-700">
                  Secure Access
                </span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                Your login is protected with advanced security measures. All
                communications are encrypted and monitored for unauthorized
                access.
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
