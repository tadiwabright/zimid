'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Shield,
  Clock,
  MapPin,
  Smartphone,
  Award,
  Star,
  Users,
  Globe,
  Lock,
  ArrowRight,
  Sparkles,
  TrendingUp,
  FileText,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

const stats = [
  {
    label: 'Secure Process',
    value: '100%',
    icon: Shield,
    color: 'from-zim-green to-zim-green/80',
  },
  {
    label: 'Online Access',
    value: '24/7',
    icon: Clock,
    color: 'from-zim-yellow to-zim-yellow/80',
  },
  {
    label: 'Registrar Offices',
    value: '50+',
    icon: MapPin,
    color: 'from-zim-red to-zim-red/80',
  },
  {
    label: 'Digital Ready',
    value: '100%',
    icon: Smartphone,
    color: 'from-zim-black to-gray-800',
  },
];

const trustIndicators = [
  { icon: Shield, text: 'Bank-Level Security' },
  { icon: Globe, text: 'International Standards' },
  { icon: Users, text: '2.5M+ Citizens Served' },
  { icon: Lock, text: 'Zero Data Breaches' },
];

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 },
  },
};

export function Hero() {
  const [hoveredStat, setHoveredStat] = useState<string | null>(null);

  return (
    <section className="relative py-20 lg:py-32">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-12 max-w-6xl mx-auto">
          {/* Floating Government Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.8, type: 'spring' }}
            className="inline-flex items-center px-8 py-4 bg-white/90 backdrop-blur-lg border border-zim-green/30 rounded-full shadow-xl"
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Award className="w-6 h-6 text-zim-green mr-3" />
            </motion.div>
            <span className="text-lg font-bold text-zim-green">
              Republic of Zimbabwe Digital Services
            </span>
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="ml-3 w-3 h-3 bg-green-500 rounded-full"
            />
          </motion.div>

          {/* Flag Strip */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="w-20 h-1 zim-flag-gradient mx-auto"
          />

          {/* Animated Title */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 1 }}
            className="space-y-6"
          >
            <h1 className="text-5xl lg:text-7xl font-black leading-tight">
              <span className="block bg-gradient-to-r from-zim-black via-zim-green to-zim-black bg-clip-text text-transparent">
                Your Digital Identity,
              </span>
              <span className="block text-zim-black mt-2">Simplified</span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              className="text-xl lg:text-2xl text-gray-700 max-w-4xl mx-auto leading-relaxed font-medium"
            >
              Apply for your Zimbabwe National Identity Card online with{' '}
              <span className="text-zim-green font-bold">
                AI-powered processing
              </span>
              ,{' '}
              <span className="text-zim-green font-bold">
                blockchain security
              </span>
              , and{' '}
              <span className="text-zim-green font-bold">
                instant digital delivery
              </span>
            </motion.p>
          </motion.div>

          {/* Enhanced Call-to-Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="flex flex-col sm:flex-row gap-6 justify-center"
          >
            <Link href="/auth/register">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  size="lg"
                  variant="ghost"
                  className="px-12 py-4 text-xl font-black shadow-2xl hover:shadow-3xl transition-all duration-500 rounded-2xl relative overflow-hidden border-0 text-white"
                  style={{
                    background:
                      'linear-gradient(to right, #007854, rgba(0, 120, 84, 0.9), #007854)',
                    color: 'white',
                  }}
                >
                  {/* Button Background Animation */}
                  <motion.div
                    initial={{ x: '-100%' }}
                    whileHover={{ x: '100%' }}
                    transition={{ duration: 0.6 }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  />
                  <span className="relative flex items-center gap-3">
                    <Sparkles className="w-6 h-6" />
                    Get Started
                    <motion.div
                      animate={{ x: [0, 4, 0] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                    >
                      <ArrowRight className="w-6 h-6" />
                    </motion.div>
                  </span>
                </Button>
              </motion.div>
            </Link>

            <Link href="/auth/login">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  size="lg"
                  variant="outline"
                  className="border-2 border-zim-black text-zim-black hover:bg-zim-black hover:text-white px-12 py-4 text-xl font-black transition-all duration-300 rounded-2xl shadow-lg hover:shadow-2xl bg-white/80 backdrop-blur-lg"
                >
                  <span className="flex items-center gap-3">
                    <Shield className="w-6 h-6" />
                    Sign In
                  </span>
                </Button>
              </motion.div>
            </Link>
          </motion.div>

          {/* Enhanced Stats Grid */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-20"
          >
            {stats.map((stat) => (
              <motion.div
                key={stat.label}
                variants={itemVariants}
                whileHover={{
                  scale: 1.05,
                  y: -5,
                  transition: { duration: 0.2 },
                }}
                onHoverStart={() => setHoveredStat(stat.label)}
                onHoverEnd={() => setHoveredStat(null)}
                className="group cursor-pointer"
              >
                <Card className="h-full shadow-xl hover:shadow-2xl transition-all duration-500 border-0 bg-white/80 backdrop-blur-lg hover:bg-white/90 relative overflow-hidden">
                  {/* Hover Effect Overlay */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    className="absolute inset-0 bg-gradient-to-r from-zim-green/5 to-zim-yellow/5 rounded-lg"
                  />

                  <CardContent className="p-8 text-center relative z-10">
                    {/* Enhanced Icon Container */}
                    <motion.div
                      whileHover={{ rotate: 360, scale: 1.1 }}
                      transition={{ duration: 0.6 }}
                      className={`w-16 h-16 bg-gradient-to-br ${stat.color} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:shadow-xl`}
                    >
                      <stat.icon className="w-8 h-8 text-white" />
                    </motion.div>

                    <motion.h3
                      animate={{
                        scale: hoveredStat === stat.label ? 1.1 : 1,
                      }}
                      className="text-3xl lg:text-4xl font-black text-zim-black mb-2"
                    >
                      {stat.value}
                    </motion.h3>

                    <p className="text-sm font-semibold text-gray-600 uppercase tracking-wider">
                      {stat.label}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          {/* Trust Indicators */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4, duration: 0.8 }}
            className="flex flex-wrap justify-center items-center gap-8 mt-16 text-sm text-gray-600"
          >
            {trustIndicators.map((indicator, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.6 + index * 0.1, duration: 0.6 }}
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-2 bg-white/60 backdrop-blur-lg px-4 py-3 rounded-full border border-gray-200/50 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <indicator.icon className="w-5 h-5 text-zim-green" />
                <span className="font-semibold">{indicator.text}</span>
              </motion.div>
            ))}
          </motion.div>

          {/* Success Metrics */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.8, duration: 0.8 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-16 max-w-4xl mx-auto"
          >
            {[
              {
                icon: FileText,
                value: '2.5M+',
                label: 'Applications Processed',
              },
              { icon: Clock, value: '4.2 days', label: 'Average Processing' },
              { icon: Star, value: '97%', label: 'Satisfaction Rate' },
              { icon: TrendingUp, value: '89%', label: 'Digital Adoption' },
            ].map((metric, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  delay: 2 + index * 0.1,
                  duration: 0.6,
                  type: 'spring',
                  stiffness: 100,
                }}
                whileHover={{
                  scale: 1.05,
                  y: -3,
                  transition: { duration: 0.2 },
                }}
                className="text-center p-4 bg-white/50 backdrop-blur-lg rounded-xl border border-white/30 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <metric.icon className="w-6 h-6 text-zim-green mx-auto mb-2" />
                <div className="text-lg font-black text-zim-black">
                  {metric.value}
                </div>
                <div className="text-xs text-gray-600 font-medium">
                  {metric.label}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
