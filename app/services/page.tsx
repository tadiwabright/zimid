'use client';

import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  UserPlus,
  RotateCcw,
  AlertCircle,
  CheckCircle,
  Clock,
  Shield,
  FileText,
  Zap,
  Phone,
  MapPin,
  Download,
  Star,
  Award,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Users,
  Globe,
  Lock,
  Smartphone,
  Timer,
  CreditCard,
  HeadphonesIcon,
  MessageCircle,
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState } from 'react';

const services = [
  {
    id: 'first-time',
    title: 'First-Time ID Application',
    description:
      "Apply for your very first National Identity Card if you're 16 or older. Start your digital identity journey with the Republic of Zimbabwe.",
    icon: UserPlus,
    price: 'FREE',
    originalPrice: null,
    processingTime: '5-7 working days',
    digitalDelivery: '24 hours after approval',
    popular: true,
    urgent: false,
    requirements: [
      'Birth Certificate (Original)',
      'Proof of Residence (Recent)',
      "Parent/Guardian's ID Details",
      'Passport Photo (Digital)',
    ],
    features: [
      'Digital ID included',
      'QR code verification',
      'Government portal access',
      'Mobile app compatibility',
    ],
    satisfaction: 98,
  },
  {
    id: 'renewal',
    title: 'ID Renewal',
    description:
      'Seamlessly renew your existing National ID with our expedited digital process. Keep your identity current and valid.',
    icon: RotateCcw,
    price: '$15 USD',
    originalPrice: '$25 USD',
    processingTime: '3-5 working days',
    digitalDelivery: '12 hours after approval',
    popular: false,
    urgent: true,
    requirements: [
      'Current/Expired ID',
      'Proof of Residence (Updated)',
      'Recent Photo (High Quality)',
      'Application Form',
    ],
    features: [
      'Instant digital copy',
      'Express processing option',
      'SMS notifications',
      'Priority support',
    ],
    satisfaction: 96,
  },
  {
    id: 'replacement',
    title: 'Lost ID Replacement',
    description:
      'Replace your lost, stolen, or damaged National Identity Card with enhanced security features and expedited processing.',
    icon: AlertCircle,
    price: '$25 USD',
    originalPrice: '$35 USD',
    processingTime: '7-10 working days',
    digitalDelivery: '48 hours after approval',
    popular: false,
    urgent: false,
    requirements: [
      'Police Report (Original)',
      'Birth Certificate (Certified)',
      'Sworn Affidavit',
      'Proof of Residence (Current)',
      'Identity Verification',
    ],
    features: [
      'Enhanced security features',
      'Fraud protection',
      'Emergency ID certificate',
      'Tracking system',
    ],
    satisfaction: 94,
  },
];

const additionalServices = [
  {
    title: 'Biometric Appointment',
    description:
      'Schedule your fingerprint and photo session at your nearest registrar office with real-time availability.',
    icon: Shield,
    features: ['Same-day booking', 'Flexible timing', 'Multiple locations'],
    link: '/offices',
  },
  {
    title: 'Digital ID Download',
    description:
      'Access your verified digital ID immediately after approval for urgent government and business transactions.',
    icon: Download,
    features: ['Instant access', 'Secure encryption', 'Mobile friendly'],
    link: '/dashboard',
  },
  {
    title: 'Office Locator',
    description:
      'Find the most convenient registrar office near you with interactive maps, operating hours, and real-time updates.',
    icon: MapPin,
    features: ['Interactive maps', 'Real-time status', 'Contact details'],
    link: '/offices',
  },
];

const stats = [
  { label: 'Applications Processed', value: '2.5M+', icon: FileText },
  { label: 'Average Processing Time', value: '4.2 days', icon: Clock },
  { label: 'Customer Satisfaction', value: '97%', icon: Star },
  { label: 'Digital Adoption Rate', value: '89%', icon: TrendingUp },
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

const cardHoverVariants = {
  rest: { scale: 1, y: 0 },
  hover: {
    scale: 1.02,
    y: -8,
    transition: {
      type: 'spring' as const,
      stiffness: 300,
      damping: 20,
    },
  },
};

const iconVariants = {
  rest: { rotate: 0, scale: 1 },
  hover: {
    rotate: 360,
    scale: 1.1,
    transition: { duration: 0.6 },
  },
};

export default function ServicesPage() {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            rotate: [0, 360],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-zim-green/10 to-transparent rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            rotate: [360, 0],
            scale: [1, 0.8, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-zim-yellow/10 to-transparent rounded-full blur-3xl"
        />
      </div>

      <Header />

      <main className="relative z-10">
        {/* Enhanced Hero Section */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2 }}
          className="relative py-20 lg:py-32"
        >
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
                <span className="text-lg font-bold bg-gradient-to-r from-zim-green to-zim-black bg-clip-text text-transparent">
                  Republic of Zimbabwe Digital Services
                </span>
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="ml-3 w-3 h-3 bg-green-500 rounded-full"
                />
              </motion.div>

              {/* Animated Title */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 1 }}
                className="space-y-6"
              >
                <h1 className="text-5xl lg:text-7xl font-black leading-tight">
                  <span className="block bg-gradient-to-r from-zim-black via-zim-green to-zim-black bg-clip-text text-transparent">
                    Modern Identity
                  </span>
                  <span className="block text-zim-black/80 mt-2">Services</span>
                </h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8, duration: 0.8 }}
                  className="text-xl lg:text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed font-medium"
                >
                  Experience next-generation government services with{' '}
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

              {/* Enhanced Stats Grid */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.8 }}
                className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-20"
              >
                {stats.map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      delay: 1.2 + index * 0.1,
                      duration: 0.6,
                      type: 'spring',
                      stiffness: 100,
                    }}
                    whileHover={{
                      scale: 1.05,
                      y: -5,
                      transition: { duration: 0.2 },
                    }}
                    className="relative group cursor-pointer"
                  >
                    <div className="p-8 bg-white/80 backdrop-blur-lg rounded-3xl border border-white/50 shadow-xl hover:shadow-2xl transition-all duration-500 group-hover:bg-white/90">
                      {/* Animated Icon Container */}
                      <motion.div
                        whileHover={{ rotate: 360, scale: 1.1 }}
                        transition={{ duration: 0.6 }}
                        className="w-16 h-16 bg-gradient-to-br from-zim-green via-zim-green/90 to-zim-green/80 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:shadow-xl"
                      >
                        <stat.icon className="w-8 h-8 text-white" />
                      </motion.div>

                      <motion.div
                        initial={false}
                        animate={{
                          scale: hoveredCard === stat.label ? 1.1 : 1,
                        }}
                        className="text-3xl lg:text-4xl font-black text-zim-black mb-2"
                      >
                        {stat.value}
                      </motion.div>

                      <div className="text-sm font-semibold text-gray-600 uppercase tracking-wider">
                        {stat.label}
                      </div>

                      {/* Hover Effect Overlay */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        whileHover={{ opacity: 1 }}
                        className="absolute inset-0 bg-gradient-to-r from-zim-green/5 to-zim-yellow/5 rounded-3xl"
                      />
                    </div>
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
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-zim-green" />
                  <span className="font-semibold">Bank-Level Security</span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-zim-green" />
                  <span className="font-semibold">International Standards</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-zim-green" />
                  <span className="font-semibold">2.5M+ Citizens Served</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-zim-green" />
                  <span className="font-semibold">Zero Data Breaches</span>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.section>

        {/* Enhanced Main Services */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="py-24 px-4"
        >
          <div className="container mx-auto">
            <motion.div variants={itemVariants} className="text-center mb-20">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center px-6 py-3 bg-zim-green/10 rounded-full mb-6"
              >
                <Sparkles className="w-5 h-5 text-zim-green mr-2" />
                <span className="text-zim-green font-bold">
                  Premium Services
                </span>
              </motion.div>

              <h2 className="text-4xl lg:text-6xl font-black text-zim-black mb-6">
                Choose Your
                <span className="block bg-gradient-to-r from-zim-green to-zim-yellow bg-clip-text text-transparent">
                  Digital Journey
                </span>
              </h2>

              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Transform your identity experience with our revolutionary
                digital services, designed for the modern citizen of Zimbabwe.
              </p>
            </motion.div>

            <div className="grid lg:grid-cols-3 gap-10 max-w-7xl mx-auto">
              {services.map((service, index) => (
                <motion.div
                  key={service.id}
                  variants={cardHoverVariants}
                  initial="rest"
                  whileHover="hover"
                  onHoverStart={() => setHoveredCard(service.id)}
                  onHoverEnd={() => setHoveredCard(null)}
                  className="group relative cursor-pointer"
                >
                  <Card
                    className={`h-full shadow-2xl hover:shadow-3xl transition-all duration-700 border-0 bg-white/90 backdrop-blur-lg overflow-hidden relative ${
                      service.popular
                        ? 'ring-2 ring-zim-green/40 shadow-3xl scale-105'
                        : 'hover:ring-2 hover:ring-zim-green/30'
                    }`}
                  >
                    {/* Enhanced Popular Badge */}
                    {service.popular && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={{
                          delay: index * 0.1 + 0.3,
                          type: 'spring',
                        }}
                        className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-20"
                      >
                        <Badge className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 text-black border-0 px-6 py-2 shadow-xl text-sm font-bold">
                          <motion.div
                            animate={{ rotate: [0, 10, -10, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            <Star className="w-4 h-4 mr-2 fill-current" />
                          </motion.div>
                          MOST POPULAR
                        </Badge>
                      </motion.div>
                    )}

                    {/* Enhanced Urgent Badge */}
                    {service.urgent && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 + 0.4 }}
                        className="absolute top-6 right-6 z-20"
                      >
                        <Badge className="bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 text-white border-0 px-4 py-2 shadow-lg">
                          <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 1, repeat: Infinity }}
                          >
                            <Zap className="w-4 h-4 mr-1" />
                          </motion.div>
                          FAST TRACK
                        </Badge>
                      </motion.div>
                    )}

                    {/* Gradient Overlay */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileHover={{ opacity: 1 }}
                      className="absolute inset-0 bg-gradient-to-br from-zim-green/5 via-transparent to-zim-yellow/5 z-10"
                    />

                    <CardHeader className="text-center pb-8 pt-12 relative z-20">
                      {/* Enhanced Icon */}
                      <motion.div
                        variants={iconVariants}
                        className="relative w-24 h-24 mx-auto mb-8"
                      >
                        <div className="absolute inset-0 bg-gradient-to-br from-zim-green via-zim-green/90 to-zim-green/80 rounded-3xl shadow-2xl group-hover:shadow-3xl transition-all duration-500" />
                        <div className="absolute inset-0 bg-white/20 rounded-3xl" />
                        <div className="relative w-full h-full flex items-center justify-center">
                          <service.icon className="w-12 h-12 text-white" />
                        </div>

                        {/* Floating particles effect */}
                        <motion.div
                          animate={{
                            y: [-2, 2, -2],
                            opacity: [0.5, 1, 0.5],
                          }}
                          transition={{ duration: 3, repeat: Infinity }}
                          className="absolute -top-2 -right-2 w-4 h-4 bg-zim-yellow rounded-full"
                        />
                      </motion.div>

                      <CardTitle className="text-2xl lg:text-3xl font-black text-zim-black mb-4 group-hover:text-zim-green transition-colors duration-300">
                        {service.title}
                      </CardTitle>

                      <p className="text-gray-600 leading-relaxed text-lg">
                        {service.description}
                      </p>
                    </CardHeader>

                    <CardContent className="space-y-8 relative z-20">
                      {/* Enhanced Pricing */}
                      <div className="text-center p-6 bg-gradient-to-r from-gray-50 to-white rounded-2xl border border-gray-100">
                        <div className="flex items-center justify-center gap-4 mb-3">
                          <div className="text-5xl font-black bg-gradient-to-r from-zim-green to-zim-green/80 bg-clip-text text-transparent">
                            {service.price}
                          </div>
                          {service.originalPrice && (
                            <div className="text-xl text-gray-400 line-through">
                              {service.originalPrice}
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="flex items-center justify-center gap-2 text-gray-600">
                            <Timer className="w-4 h-4" />
                            <span className="font-medium">
                              {service.processingTime}
                            </span>
                          </div>
                          <div className="flex items-center justify-center gap-2 text-zim-green">
                            <Smartphone className="w-4 h-4" />
                            <span className="font-bold">
                              {service.digitalDelivery}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Enhanced Satisfaction Score */}
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="text-center p-6 bg-gradient-to-r from-green-50 via-emerald-50 to-green-50 rounded-2xl border border-green-200"
                      >
                        <div className="flex items-center justify-center gap-3 mb-2">
                          <motion.div
                            animate={{ rotate: [0, 360] }}
                            transition={{
                              duration: 3,
                              repeat: Infinity,
                              ease: 'linear',
                            }}
                          >
                            <Star className="w-6 h-6 text-yellow-500 fill-current" />
                          </motion.div>
                          <span className="text-3xl font-black text-green-700">
                            {service.satisfaction}%
                          </span>
                        </div>
                        <div className="text-sm font-bold text-green-600 uppercase tracking-wider">
                          Satisfaction Rate
                        </div>
                      </motion.div>

                      {/* Enhanced Requirements */}
                      <div className="space-y-4">
                        <h4 className="font-black text-zim-black flex items-center gap-2 text-lg">
                          <FileText className="w-5 h-5 text-zim-green" />
                          Required Documents
                        </h4>
                        <div className="space-y-3">
                          {service.requirements.map((req, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.1 + idx * 0.1 }}
                              className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl"
                            >
                              <CheckCircle className="w-5 h-5 text-zim-green mt-0.5 flex-shrink-0" />
                              <span className="text-gray-700 font-medium">
                                {req}
                              </span>
                            </motion.div>
                          ))}
                        </div>
                      </div>

                      {/* Enhanced Features */}
                      <div className="space-y-4">
                        <h4 className="font-black text-zim-black flex items-center gap-2 text-lg">
                          <Shield className="w-5 h-5 text-zim-green" />
                          Premium Features
                        </h4>
                        <div className="grid grid-cols-1 gap-3">
                          {service.features.map((feature, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: index * 0.1 + idx * 0.1 }}
                              whileHover={{ scale: 1.02 }}
                              className="text-sm bg-gradient-to-r from-zim-green/15 via-zim-green/10 to-zim-green/15 text-zim-green px-4 py-3 rounded-xl text-center font-bold border border-zim-green/30"
                            >
                              {feature}
                            </motion.div>
                          ))}
                        </div>
                      </div>

                      {/* Enhanced CTA Button */}
                      <Link href="/auth/register" className="block">
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Button
                            variant="ghost"
                            className={`w-full h-14 text-xl font-black transition-all duration-500 shadow-2xl hover:shadow-3xl relative overflow-hidden border-0 text-white`}
                            style={{
                              background: service.popular
                                ? 'linear-gradient(to right, #007854, rgba(0, 120, 84, 0.9), #007854)'
                                : 'linear-gradient(to right, #000000, #4b5563, #000000)',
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

                            <span className="relative flex items-center justify-center gap-3">
                              {hoveredCard === service.id ? (
                                <motion.span
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  className="flex items-center gap-3"
                                >
                                  <Sparkles className="w-6 h-6" />
                                  START YOUR JOURNEY
                                  <motion.div
                                    animate={{ x: [0, 8, 0] }}
                                    transition={{
                                      repeat: Infinity,
                                      duration: 1.5,
                                    }}
                                  >
                                    <ArrowRight className="w-6 h-6" />
                                  </motion.div>
                                </motion.span>
                              ) : (
                                <>
                                  <CreditCard className="w-6 h-6" />
                                  START APPLICATION
                                </>
                              )}
                            </span>
                          </Button>
                        </motion.div>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Enhanced Additional Services */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="py-24 px-4 bg-gradient-to-br from-gray-50 via-white to-blue-50/30 relative"
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              }}
            />
          </div>

          <div className="container mx-auto relative">
            <motion.div variants={itemVariants} className="text-center mb-20">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center px-6 py-3 bg-white/80 backdrop-blur-lg rounded-full mb-6 border border-gray-200"
              >
                <Users className="w-5 h-5 text-zim-green mr-2" />
                <span className="text-zim-green font-bold">
                  Support Services
                </span>
              </motion.div>

              <h2 className="text-4xl lg:text-5xl font-black text-zim-black mb-6">
                Complete
                <span className="block bg-gradient-to-r from-zim-green to-zim-yellow bg-clip-text text-transparent">
                  Digital Ecosystem
                </span>
              </h2>

              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Comprehensive support services designed to enhance every aspect
                of your digital identity journey.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {additionalServices.map((service, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  whileHover={{ y: -12, scale: 1.03 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className="group"
                >
                  <Link href={service.link}>
                    <Card className="h-full text-center p-8 shadow-xl hover:shadow-3xl transition-all duration-700 border-0 bg-white/90 backdrop-blur-lg group cursor-pointer relative overflow-hidden">
                      {/* Hover Gradient */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        whileHover={{ opacity: 1 }}
                        className="absolute inset-0 bg-gradient-to-br from-zim-green/5 via-transparent to-zim-yellow/5"
                      />

                      <div className="relative z-10">
                        {/* Enhanced Icon */}
                        <motion.div
                          whileHover={{ rotate: 360, scale: 1.1 }}
                          transition={{ duration: 0.8, type: 'spring' }}
                          className="w-20 h-20 bg-gradient-to-br from-zim-yellow/20 via-zim-yellow/30 to-zim-yellow/20 rounded-3xl flex items-center justify-center mx-auto mb-8 group-hover:shadow-2xl transition-all duration-500 relative"
                        >
                          <service.icon className="w-10 h-10 text-zim-black group-hover:text-zim-green transition-colors duration-300" />

                          {/* Floating effect */}
                          <motion.div
                            animate={{
                              scale: [1, 1.2, 1],
                              opacity: [0.3, 0.6, 0.3],
                            }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="absolute inset-0 bg-zim-green/20 rounded-3xl"
                          />
                        </motion.div>

                        <h3 className="text-2xl font-black text-zim-black mb-6 group-hover:text-zim-green transition-colors duration-300">
                          {service.title}
                        </h3>

                        <p className="text-gray-600 mb-8 leading-relaxed text-lg">
                          {service.description}
                        </p>

                        <div className="space-y-3 mb-8">
                          {service.features.map((feature, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.1 + idx * 0.1 }}
                              whileHover={{ scale: 1.05 }}
                              className="text-sm text-white bg-gradient-to-r from-zim-green to-zim-green/80 px-4 py-2 rounded-full inline-block mx-1 font-bold shadow-lg"
                            >
                              {feature}
                            </motion.div>
                          ))}
                        </div>

                        <motion.div
                          className="flex items-center justify-center gap-2 text-zim-green font-black text-lg group-hover:text-zim-black transition-colors duration-300"
                          whileHover={{ x: 8 }}
                        >
                          Explore Service
                          <motion.div
                            animate={{ x: [0, 4, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                          >
                            <ArrowRight className="w-5 h-5" />
                          </motion.div>
                        </motion.div>
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Enhanced Support Section */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="py-24 px-4 bg-gradient-to-br from-zim-green/5 via-zim-yellow/5 to-zim-green/5 relative overflow-hidden"
        >
          {/* Background Elements */}
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
            className="absolute top-20 right-20 w-40 h-40 border border-zim-green/10 rounded-full"
          />
          <motion.div
            animate={{ rotate: [360, 0] }}
            transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
            className="absolute bottom-20 left-20 w-32 h-32 border border-zim-yellow/10 rounded-full"
          />

          <div className="container mx-auto text-center relative">
            <div className="max-w-4xl mx-auto">
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8, type: 'spring' }}
                className="w-28 h-28 bg-gradient-to-br from-zim-green via-zim-green/90 to-zim-green/80 rounded-full flex items-center justify-center mx-auto mb-12 shadow-3xl relative"
              >
                <HeadphonesIcon className="w-14 h-14 text-white" />

                {/* Pulse Animation */}
                <motion.div
                  animate={{ scale: [1, 1.5, 1], opacity: [0.7, 0, 0.7] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 bg-zim-green rounded-full"
                />
              </motion.div>

              <h2 className="text-4xl lg:text-6xl font-black text-zim-black mb-8">
                24/7 Expert
                <span className="block bg-gradient-to-r from-zim-green to-zim-yellow bg-clip-text text-transparent">
                  Support Team
                </span>
              </h2>

              <p className="text-xl lg:text-2xl text-gray-600 mb-12 leading-relaxed font-medium">
                Our dedicated team of identity specialists is available around
                the clock to ensure your digital transformation journey is
                smooth, secure, and successful.
              </p>

              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Link href="/help">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      variant="ghost"
                      className="px-10 py-4 text-xl font-black shadow-2xl hover:shadow-3xl transition-all duration-300 rounded-2xl border-0 text-white"
                      style={{
                        background:
                          'linear-gradient(to right, #007854, rgba(0, 120, 84, 0.9), #007854)',
                        color: 'white',
                      }}
                    >
                      <HeadphonesIcon className="w-6 h-6 mr-3" />
                      Contact Support
                      <motion.div
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="ml-3"
                      >
                        <Phone className="w-6 h-6" />
                      </motion.div>
                    </Button>
                  </motion.div>
                </Link>

                <Link href="/help">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      variant="outline"
                      className="border-2 border-zim-green text-zim-green hover:bg-zim-green hover:text-white px-10 py-4 text-xl font-black transition-all duration-300 rounded-2xl shadow-lg hover:shadow-2xl"
                      style={{
                        borderColor: '#007854',
                        color: '#007854',
                        backgroundColor: 'transparent',
                      }}
                    >
                      <MessageCircle className="w-6 h-6 mr-3" />
                      Live Chat
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="ml-3 w-3 h-3 bg-green-500 rounded-full"
                      />
                    </Button>
                  </motion.div>
                </Link>
              </div>

              {/* Support Features */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-16"
              >
                {[
                  { icon: Clock, text: '24/7 Availability' },
                  { icon: Users, text: 'Expert Staff' },
                  { icon: MessageCircle, text: 'Multi-Channel' },
                  { icon: Shield, text: 'Secure Support' },
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 + index * 0.1, duration: 0.6 }}
                    whileHover={{ scale: 1.05, y: -5 }}
                    className="text-center p-6 bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <item.icon className="w-8 h-8 text-zim-green mx-auto mb-3" />
                    <span className="text-sm font-bold text-gray-700">
                      {item.text}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </motion.section>
      </main>

      <Footer />
    </div>
  );
}
