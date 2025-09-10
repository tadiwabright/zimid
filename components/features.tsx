'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  FileText,
  Calendar,
  Download,
  MapPin,
  Shield,
  Clock,
  Smartphone,
  Users,
  ArrowRight,
  Sparkles,
  Star,
  Award,
  Zap,
  HeadphonesIcon,
  MessageCircle,
  HelpCircle,
  CheckCircle,
} from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState } from 'react';

const features = [
  {
    icon: FileText,
    title: 'AI-Powered Application',
    description:
      'Complete your ID application with intelligent form assistance and automated document verification.',
    color: 'from-zim-green to-zim-green/80',
    category: 'Smart Process',
  },
  {
    icon: Calendar,
    title: 'Smart Biometric Booking',
    description:
      'Schedule appointments with real-time availability and intelligent slot optimization.',
    color: 'from-zim-yellow to-zim-yellow/80',
    category: 'Convenience',
  },
  {
    icon: Download,
    title: 'Instant Digital ID',
    description:
      'Receive blockchain-secured digital ID with QR verification and instant government access.',
    color: 'from-zim-red to-zim-red/80',
    category: 'Digital First',
  },
  {
    icon: MapPin,
    title: 'Intelligent Office Locator',
    description:
      'Find optimal routes with live traffic updates, queue times, and service availability.',
    color: 'from-zim-black to-gray-800',
    category: 'Navigation',
  },
  {
    icon: Shield,
    title: 'Military-Grade Security',
    description:
      'Advanced encryption, biometric verification, and zero-trust architecture protection.',
    color: 'from-blue-600 to-blue-800',
    category: 'Security',
  },
  {
    icon: Clock,
    title: 'Real-Time Analytics',
    description:
      'Live application tracking with predictive completion times and status notifications.',
    color: 'from-purple-600 to-purple-800',
    category: 'Tracking',
  },
  {
    icon: Smartphone,
    title: 'Cross-Platform Excellence',
    description:
      'Seamless experience across all devices with offline capabilities and sync.',
    color: 'from-green-600 to-green-800',
    category: 'Mobile',
  },
  {
    icon: Users,
    title: 'AI Assistant 24/7',
    description:
      'Multilingual chatbot with natural language processing and instant problem resolution.',
    color: 'from-orange-600 to-orange-800',
    category: 'Support',
  },
];

const additionalServices = [
  {
    title: 'Premium Support',
    description:
      'Get dedicated assistance from our expert team for complex applications.',
    icon: HeadphonesIcon,
    features: ['24/7 Expert Help', 'Priority Processing', 'Phone Support'],
    link: '/help',
  },
  {
    title: 'Express Processing',
    description:
      'Fast-track your application with our premium processing service.',
    icon: Zap,
    features: ['2x Faster Processing', 'Priority Queue', 'SMS Updates'],
    link: '/services',
  },
  {
    title: 'Mobile App',
    description:
      'Download our mobile app for the complete digital identity experience.',
    icon: Smartphone,
    features: ['Offline Access', 'Push Notifications', 'Biometric Login'],
    link: '/download',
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

const cardHoverVariants = {
  rest: { scale: 1, y: 0 },
  hover: {
    scale: 1.03,
    y: -8,
    transition: {
      type: 'spring' as const,
      stiffness: 300,
      damping: 20,
    },
  },
};

export function Features() {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  return (
    <div className="relative">
      {/* Main Features Section */}
      <section className="py-24 px-4 bg-gradient-to-br from-gray-50 via-white to-blue-50/30 relative">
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
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center px-6 py-3 bg-zim-green/10 rounded-full mb-6"
            >
              <Sparkles className="w-5 h-5 text-zim-green mr-2" />
              <span className="text-zim-green font-bold">
                Next-Gen Features
              </span>
            </motion.div>

            <h2 className="text-4xl lg:text-6xl font-black text-zim-black mb-6">
              Why Choose Our
              <span className="block bg-gradient-to-r from-zim-green to-zim-yellow bg-clip-text text-transparent">
                Digital Platform?
              </span>
            </h2>

            <p className="text-xl lg:text-2xl text-gray-700 max-w-4xl mx-auto leading-relaxed font-medium">
              Experience the future of government services with our
              revolutionary digital identity platform powered by cutting-edge
              technology.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={cardHoverVariants}
                initial="rest"
                whileHover="hover"
                onHoverStart={() => setHoveredCard(feature.title)}
                onHoverEnd={() => setHoveredCard(null)}
                className="group cursor-pointer"
              >
                <Card className="h-full shadow-xl hover:shadow-3xl transition-all duration-700 border-0 bg-white/90 backdrop-blur-lg overflow-hidden relative">
                  {/* Gradient Overlay */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    className="absolute inset-0 bg-gradient-to-br from-zim-green/5 via-transparent to-zim-yellow/5 z-10"
                  />

                  {/* Category Badge */}
                  <div className="absolute top-4 right-4 z-20">
                    <div className="bg-white/80 backdrop-blur-lg px-3 py-1 rounded-full border border-gray-200/50">
                      <span className="text-xs font-bold text-gray-600">
                        {feature.category}
                      </span>
                    </div>
                  </div>

                  <CardHeader className="text-center pb-6 pt-8 relative z-20">
                    {/* Enhanced Icon */}
                    <motion.div
                      whileHover={{ rotate: 360, scale: 1.1 }}
                      transition={{ duration: 0.8, type: 'spring' }}
                      className="relative w-20 h-20 mx-auto mb-6"
                    >
                      <div
                        className={`absolute inset-0 bg-gradient-to-br ${feature.color} rounded-3xl shadow-2xl group-hover:shadow-3xl transition-all duration-500`}
                      />
                      <div className="absolute inset-0 bg-white/20 rounded-3xl" />
                      <div className="relative w-full h-full flex items-center justify-center">
                        {feature.icon ? (
                          <feature.icon className="w-10 h-10 text-white" />
                        ) : (
                          <HelpCircle className="w-10 h-10 text-white" />
                        )}
                      </div>

                      {/* Floating particles effect */}
                      <motion.div
                        animate={{
                          y: [-2, 2, -2],
                          opacity: [0.5, 1, 0.5],
                        }}
                        transition={{ duration: 3, repeat: Infinity }}
                        className="absolute -top-1 -right-1 w-3 h-3 bg-zim-yellow rounded-full"
                      />
                    </motion.div>

                    <CardTitle className="text-xl lg:text-2xl font-black text-zim-black mb-4 group-hover:text-zim-green transition-colors duration-300">
                      {feature.title}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="relative z-20 pb-8">
                    <p className="text-gray-700 leading-relaxed text-center mb-6">
                      {feature.description}
                    </p>

                    {/* Enhanced CTA */}
                    <motion.div
                      className="flex items-center justify-center gap-2 text-zim-green font-black text-sm group-hover:text-zim-black transition-colors duration-300"
                      whileHover={{ x: 4 }}
                    >
                      {hoveredCard === feature.title ? (
                        <motion.span
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="flex items-center gap-2"
                        >
                          <Star className="w-4 h-4" />
                          Learn More
                          <motion.div
                            animate={{ x: [0, 4, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                          >
                            <ArrowRight className="w-4 h-4" />
                          </motion.div>
                        </motion.span>
                      ) : (
                        <>
                          Explore Feature
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </motion.div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Additional Services Section */}
      <section className="py-24 px-4 bg-gradient-to-br from-zim-green/5 via-zim-yellow/5 to-zim-green/5 relative overflow-hidden">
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

        <div className="container mx-auto relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center px-6 py-3 bg-white/80 backdrop-blur-lg rounded-full mb-6 border border-gray-200"
            >
              <Award className="w-5 h-5 text-zim-green mr-2" />
              <span className="text-zim-green font-bold">Premium Services</span>
            </motion.div>

            <h2 className="text-4xl lg:text-5xl font-black text-zim-black mb-6">
              Enhanced
              <span className="block bg-gradient-to-r from-zim-green to-zim-yellow bg-clip-text text-transparent">
                Service Experience
              </span>
            </h2>

            <p className="text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
              Take advantage of our premium services designed to enhance every
              aspect of your digital identity journey.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {additionalServices.map((service, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2, duration: 0.6 }}
                whileHover={{ y: -12, scale: 1.03 }}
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
                        {service.icon ? (
                          <service.icon className="w-10 h-10 text-zim-black group-hover:text-zim-green transition-colors duration-300" />
                        ) : (
                          <CheckCircle className="w-10 h-10 text-zim-black group-hover:text-zim-green transition-colors duration-300" />
                        )}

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

                      <p className="text-gray-700 mb-8 leading-relaxed">
                        {service.description}
                      </p>

                      <div className="space-y-3 mb-8">
                        {service.features.map((feature, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: -10 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 + idx * 0.1 }}
                            whileHover={{ scale: 1.05 }}
                            className="text-sm text-white bg-gradient-to-r from-zim-green to-zim-green/80 px-4 py-2 rounded-full inline-block mx-1 font-bold shadow-lg"
                          >
                            {feature}
                          </motion.div>
                        ))}
                      </div>

                      <motion.div
                        className="flex items-center justify-center gap-2 text-zim-green font-black group-hover:text-zim-black transition-colors duration-300"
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
      </section>

      {/* Enhanced CTA Section */}
      <section className="py-24 px-4 bg-gradient-to-br from-zim-green/10 via-zim-yellow/10 to-zim-green/10 relative overflow-hidden">
        {/* Background Elements */}
        <motion.div
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
          className="absolute top-20 right-20 w-40 h-40 border border-zim-green/10 rounded-full"
        />

        <div className="container mx-auto text-center relative">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, type: 'spring' }}
              className="w-28 h-28 bg-gradient-to-br from-zim-green via-zim-green/90 to-zim-green/80 rounded-full flex items-center justify-center mx-auto mb-12 shadow-3xl relative"
            >
              <Sparkles className="w-14 h-14 text-white" />

              {/* Pulse Animation */}
              <motion.div
                animate={{ scale: [1, 1.5, 1], opacity: [0.7, 0, 0.7] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-zim-green rounded-full"
              />
            </motion.div>

            <h2 className="text-4xl lg:text-6xl font-black text-zim-black mb-8">
              Ready to Get
              <span className="block bg-gradient-to-r from-zim-green to-zim-yellow bg-clip-text text-transparent">
                Started?
              </span>
            </h2>

            <p className="text-xl lg:text-2xl text-gray-700 mb-12 leading-relaxed font-medium">
              Join millions of Zimbabweans who have already transformed their
              identity experience with our digital platform.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Link href="/auth/register">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    variant="ghost"
                    className="px-12 py-4 text-xl font-black shadow-2xl hover:shadow-3xl transition-all duration-300 rounded-2xl border-0 text-white"
                    style={{
                      background:
                        'linear-gradient(to right, #007854, rgba(0, 120, 84, 0.9), #007854)',
                      color: 'white',
                    }}
                  >
                    <Sparkles className="w-6 h-6 mr-3" />
                    Start Your Application
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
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
                    className="border-2 border-zim-green text-zim-green hover:bg-zim-green hover:text-white px-12 py-4 text-xl font-black transition-all duration-300 rounded-2xl shadow-lg hover:shadow-2xl bg-white/80 backdrop-blur-lg"
                    style={{
                      borderColor: '#007854',
                      color: '#007854',
                      backgroundColor: 'rgba(255, 255, 255, 0.8)',
                    }}
                  >
                    <MessageCircle className="w-6 h-6 mr-3" />
                    Get Help
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="ml-3 w-3 h-3 bg-green-500 rounded-full"
                    />
                  </Button>
                </motion.div>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
