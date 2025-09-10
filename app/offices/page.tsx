'use client';

import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Star,
  Award,
  Navigation,
  Calendar,
  Users,
  ArrowRight,
  Shield,
  CheckCircle,
  Info,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState } from 'react';

const offices = [
  {
    id: 'harare-central',
    name: 'Harare Central Registry',
    address: '123 Main Street, Harare, Zimbabwe',
    phone: '+263 4 123 4567',
    email: 'harare@zimeid.gov.zw',
    hours: 'Monday - Friday: 8:00 AM - 4:30 PM',
    services: [
      'All ID Services',
      'Biometric Collection',
      'Document Verification',
    ],
    featured: true,
    waitTime: '15-30 min',
    rating: 4.8,
    totalApplications: '1.2M+',
  },
  {
    id: 'bulawayo-main',
    name: 'Bulawayo Main Office',
    address: '456 Fife Street, Bulawayo, Zimbabwe',
    phone: '+263 9 876 5432',
    email: 'bulawayo@zimeid.gov.zw',
    hours: 'Monday - Friday: 8:00 AM - 4:30 PM',
    services: ['All ID Services', 'Biometric Collection', 'Renewals'],
    featured: true,
    waitTime: '20-35 min',
    rating: 4.7,
    totalApplications: '800K+',
  },
  {
    id: 'mutare-office',
    name: 'Mutare Registry Office',
    address: '789 Herbert Chitepo Street, Mutare, Zimbabwe',
    phone: '+263 20 111 2222',
    email: 'mutare@zimeid.gov.zw',
    hours: 'Monday - Friday: 8:00 AM - 4:00 PM',
    services: ['ID Applications', 'Biometric Collection', 'Replacements'],
    featured: false,
    waitTime: '10-20 min',
    rating: 4.6,
    totalApplications: '450K+',
  },
  {
    id: 'gweru-branch',
    name: 'Gweru Branch Office',
    address: '321 Robert Mugabe Way, Gweru, Zimbabwe',
    phone: '+263 54 333 4444',
    email: 'gweru@zimeid.gov.zw',
    hours: 'Monday - Friday: 8:30 AM - 4:00 PM',
    services: ['ID Applications', 'Renewals', 'Document Verification'],
    featured: false,
    waitTime: '5-15 min',
    rating: 4.5,
    totalApplications: '320K+',
  },
  {
    id: 'masvingo-office',
    name: 'Masvingo Registry',
    address: '654 Leopold Takawira Street, Masvingo, Zimbabwe',
    phone: '+263 39 555 6666',
    email: 'masvingo@zimeid.gov.zw',
    hours: 'Monday - Friday: 8:00 AM - 4:00 PM',
    services: ['All ID Services', 'Biometric Collection'],
    featured: false,
    waitTime: '8-18 min',
    rating: 4.4,
    totalApplications: '280K+',
  },
  {
    id: 'chitungwiza-branch',
    name: 'Chitungwiza Branch',
    address: 'Unit 5 Shopping Centre, Chitungwiza, Zimbabwe',
    phone: '+263 4 777 8888',
    email: 'chitungwiza@zimeid.gov.zw',
    hours: 'Monday - Friday: 8:30 AM - 4:00 PM',
    services: ['ID Applications', 'Renewals'],
    featured: false,
    waitTime: '12-25 min',
    rating: 4.3,
    totalApplications: '190K+',
  },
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
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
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

export default function OfficesPage() {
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
                  Official Government Registry Offices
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
                    Find Your Nearest
                  </span>
                  <span className="block text-zim-black/80 mt-2">
                    Registry Office
                  </span>
                </h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8, duration: 0.8 }}
                  className="text-xl lg:text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed font-medium"
                >
                  Visit our state-of-the-art registry offices for{' '}
                  <span className="text-zim-green font-bold">
                    biometric collection
                  </span>
                  ,{' '}
                  <span className="text-zim-green font-bold">
                    document verification
                  </span>
                  , and{' '}
                  <span className="text-zim-green font-bold">
                    professional assistance
                  </span>
                </motion.p>
              </motion.div>

              {/* Enhanced Stats */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.8 }}
                className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-20"
              >
                {[
                  { icon: MapPin, value: '50+', label: 'Registry Offices' },
                  { icon: Users, value: '2.5M+', label: 'Citizens Served' },
                  { icon: Clock, value: '15 min', label: 'Average Wait Time' },
                  { icon: Star, value: '4.6★', label: 'Average Rating' },
                ].map((stat, index) => (
                  <motion.div
                    key={index}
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
                    className="text-center p-6 bg-white/50 backdrop-blur-lg rounded-xl border border-white/30 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <stat.icon className="w-8 h-8 text-zim-green mx-auto mb-3" />
                    <div className="text-2xl font-black text-zim-black">
                      {stat.value}
                    </div>
                    <div className="text-sm text-gray-600 font-medium">
                      {stat.label}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </motion.section>

        {/* Enhanced Office Grid */}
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
                <MapPin className="w-5 h-5 text-zim-green mr-2" />
                <span className="text-zim-green font-bold">
                  Office Locations
                </span>
              </motion.div>

              <h2 className="text-4xl lg:text-6xl font-black text-zim-black mb-6">
                Professional Registry
                <span className="block bg-gradient-to-r from-zim-green to-zim-yellow bg-clip-text text-transparent">
                  Service Centers
                </span>
              </h2>

              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Visit our modern facilities equipped with the latest biometric
                technology and staffed by certified professionals.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
              {offices.map((office, index) => (
                <motion.div
                  key={office.id}
                  variants={cardHoverVariants}
                  initial="rest"
                  whileHover="hover"
                  onHoverStart={() => setHoveredCard(office.id)}
                  onHoverEnd={() => setHoveredCard(null)}
                  className="group relative cursor-pointer"
                >
                  <Card
                    className={`h-full shadow-2xl hover:shadow-3xl transition-all duration-700 border-0 bg-white/90 backdrop-blur-lg overflow-hidden relative ${
                      office.featured
                        ? 'ring-2 ring-zim-green/40 shadow-3xl scale-105'
                        : 'hover:ring-2 hover:ring-zim-green/30'
                    }`}
                  >
                    {/* Featured Badge */}
                    {office.featured && (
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
                          FEATURED OFFICE
                        </Badge>
                      </motion.div>
                    )}

                    {/* Gradient Overlay */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileHover={{ opacity: 1 }}
                      className="absolute inset-0 bg-gradient-to-br from-zim-green/5 via-transparent to-zim-yellow/5 z-10"
                    />

                    <CardHeader className="relative z-20 pb-4">
                      <div className="flex items-start justify-between mb-4">
                        <CardTitle className="text-xl font-black text-zim-black group-hover:text-zim-green transition-colors duration-300">
                          {office.name}
                        </CardTitle>
                        <div className="flex items-center gap-2">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span className="text-sm font-bold text-gray-700">
                            {office.rating}
                          </span>
                        </div>
                      </div>

                      {/* Enhanced Stats */}
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="text-center p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                          <div className="text-lg font-black text-green-700">
                            {office.waitTime}
                          </div>
                          <div className="text-xs text-green-600 font-medium">
                            Wait Time
                          </div>
                        </div>
                        <div className="text-center p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200">
                          <div className="text-lg font-black text-blue-700">
                            {office.totalApplications}
                          </div>
                          <div className="text-xs text-blue-600 font-medium">
                            Processed
                          </div>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="relative z-20 space-y-4">
                      {/* Enhanced Contact Info */}
                      <div className="space-y-3">
                        <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-xl">
                          <MapPin className="w-5 h-5 text-zim-red mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-zim-black">
                              Address
                            </p>
                            <p className="text-sm text-gray-600">
                              {office.address}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-xl">
                          <Phone className="w-5 h-5 text-zim-green mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-zim-black">
                              Phone
                            </p>
                            <p className="text-sm text-gray-600">
                              {office.phone}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-xl">
                          <Mail className="w-5 h-5 text-zim-yellow mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-zim-black">
                              Email
                            </p>
                            <p className="text-sm text-gray-600">
                              {office.email}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-xl">
                          <Clock className="w-5 h-5 text-zim-black mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-zim-black">
                              Hours
                            </p>
                            <p className="text-sm text-gray-600">
                              {office.hours}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Enhanced Services */}
                      <div>
                        <p className="text-sm font-medium text-zim-black mb-3">
                          Services Available
                        </p>
                        <div className="grid gap-2">
                          {office.services.map((service, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.1 + idx * 0.1 }}
                              whileHover={{ scale: 1.02 }}
                              className="text-sm bg-gradient-to-r from-zim-green/15 via-zim-green/10 to-zim-green/15 text-zim-green px-3 py-2 rounded-lg text-center font-bold border border-zim-green/30"
                            >
                              {service}
                            </motion.div>
                          ))}
                        </div>
                      </div>

                      {/* Enhanced Action Buttons */}
                      <div className="flex space-x-2 pt-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="flex-1 text-white"
                          style={{
                            background:
                              'linear-gradient(to right, #007854, rgba(0, 120, 84, 0.9), #007854)',
                            color: 'white',
                          }}
                          onClick={() =>
                            window.open(
                              `https://maps.google.com/?q=${encodeURIComponent(office.address)}`,
                              '_blank'
                            )
                          }
                        >
                          <Navigation className="w-4 h-4 mr-2" />
                          {hoveredCard === office.id
                            ? 'Get Directions'
                            : 'Directions'}
                        </Button>
                        <Link href="/auth/login" className="flex-1">
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-full border-2 border-zim-green text-zim-green hover:bg-zim-green hover:text-white transition-all duration-300"
                            style={{
                              borderColor: '#007854',
                              color: '#007854',
                              backgroundColor: 'transparent',
                            }}
                          >
                            <ArrowRight className="w-4 h-4 mr-2" />
                            Book Now
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Enhanced Information Section */}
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

          <div className="container mx-auto relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <div className="inline-flex items-center px-6 py-3 bg-white/80 backdrop-blur-lg rounded-full mb-6 border border-gray-200">
                <Info className="w-5 h-5 text-zim-green mr-2" />
                <span className="text-zim-green font-bold">
                  Important Information
                </span>
              </div>

              <h2 className="text-4xl lg:text-5xl font-black text-zim-black mb-6">
                Office Visit
                <span className="block bg-gradient-to-r from-zim-green to-zim-yellow bg-clip-text text-transparent">
                  Guidelines
                </span>
              </h2>
            </motion.div>

            <Card className="shadow-3xl bg-white/90 backdrop-blur-lg border-0">
              <CardContent className="p-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    <div className="flex items-center mb-6">
                      <div className="w-12 h-12 bg-gradient-to-r from-zim-green to-zim-green/80 rounded-xl flex items-center justify-center mr-4">
                        <CheckCircle className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-2xl font-black text-zim-black">
                        What to Bring
                      </h3>
                    </div>
                    <div className="space-y-3">
                      {[
                        'All required documents (originals and copies)',
                        'Application confirmation receipt',
                        'Valid identification',
                        'Payment for applicable fees',
                      ].map((item, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1, duration: 0.5 }}
                          className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200"
                        >
                          <CheckCircle className="w-5 h-5 text-zim-green mt-0.5 flex-shrink-0" />
                          <span className="text-gray-700 font-medium">
                            {item}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                  >
                    <div className="flex items-center mb-6">
                      <div className="w-12 h-12 bg-gradient-to-r from-zim-yellow to-zim-yellow/80 rounded-xl flex items-center justify-center mr-4">
                        <AlertCircle className="w-6 h-6 text-zim-black" />
                      </div>
                      <h3 className="text-2xl font-black text-zim-black">
                        Office Guidelines
                      </h3>
                    </div>
                    <div className="space-y-3">
                      {[
                        'Arrive 15 minutes before your appointment',
                        'Dress code: Smart casual attire required',
                        'Mobile phones must be on silent mode',
                        'Children must be accompanied by adults',
                      ].map((item, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: 10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          transition={{
                            delay: index * 0.1 + 0.2,
                            duration: 0.5,
                          }}
                          className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200"
                        >
                          <AlertCircle className="w-5 h-5 text-zim-yellow mt-0.5 flex-shrink-0" />
                          <span className="text-gray-700 font-medium">
                            {item}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </div>

                {/* CTA Section */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.8 }}
                  className="mt-12 p-8 bg-gradient-to-r from-zim-green/10 via-zim-yellow/10 to-zim-green/10 rounded-2xl text-center border border-zim-green/20"
                >
                  <h4 className="text-2xl font-black text-zim-black mb-4">
                    Ready to Visit?
                  </h4>
                  <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                    Book your appointment online and save time at your nearest
                    registry office. Our professional staff is ready to assist
                    you.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link href="/auth/login">
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Button
                          variant="ghost"
                          className="px-8 py-4 text-lg font-black shadow-2xl hover:shadow-3xl transition-all duration-300 rounded-2xl text-white"
                          style={{
                            background:
                              'linear-gradient(to right, #007854, rgba(0, 120, 84, 0.9), #007854)',
                            color: 'white',
                          }}
                        >
                          <Calendar className="w-6 h-6 mr-3" />
                          Book Appointment
                          <motion.div
                            animate={{ x: [0, 4, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                            className="ml-3"
                          >
                            <ArrowRight className="w-6 h-6" />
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
                          className="px-8 py-4 text-lg font-black border-2 border-zim-green text-zim-green hover:bg-zim-green hover:text-white transition-all duration-300 rounded-2xl shadow-lg hover:shadow-2xl bg-white/80 backdrop-blur-lg"
                          style={{
                            borderColor: '#007854',
                            color: '#007854',
                            backgroundColor: 'rgba(255, 255, 255, 0.8)',
                          }}
                        >
                          <Shield className="w-6 h-6 mr-3" />
                          Get Help
                        </Button>
                      </motion.div>
                    </Link>
                  </div>
                </motion.div>
              </CardContent>
            </Card>
          </div>
        </motion.section>
      </main>

      <Footer />
    </div>
  );
}
