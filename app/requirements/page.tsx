'use client';

import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle,
  AlertTriangle,
  FileText,
  Users,
  Clock,
  Shield,
  BookOpen,
  Star,
  ArrowRight,
} from 'lucide-react';
import { motion } from 'framer-motion';

const requirements = [
  {
    type: 'First-Time Application',
    badge: 'FREE',
    badgeColor: 'bg-zim-green',
    icon: Users,
    eligibility: [
      'Must be 16 years or older',
      'Zimbabwean citizen by birth or naturalization',
      'Never had a National ID before',
    ],
    documents: [
      {
        name: 'Birth Certificate',
        description:
          'Original or certified copy issued by the Registrar General',
        required: true,
      },
      {
        name: 'Proof of Residence',
        description:
          'Utility bill, lease agreement, or affidavit from local authority',
        required: true,
      },
      {
        name: "Relative's ID",
        description:
          "Copy of parent/guardian's National ID with relationship proof",
        required: true,
      },
      {
        name: 'School Certificate',
        description: 'For applicants under 18 years (if available)',
        required: false,
      },
    ],
  },
  {
    type: 'ID Renewal',
    badge: '$15 USD',
    badgeColor: 'bg-zim-yellow text-zim-black',
    icon: FileText,
    eligibility: [
      'Current ID holder',
      'ID expired or expiring within 6 months',
      'No major changes in personal details',
    ],
    documents: [
      {
        name: 'Current/Expired ID',
        description: 'Your existing National Identity Card',
        required: true,
      },
      {
        name: 'Proof of Residence',
        description: 'Recent utility bill or lease agreement (within 3 months)',
        required: true,
      },
      {
        name: 'Recent Passport Photo',
        description: 'Colored passport-size photograph (35mm x 45mm)',
        required: true,
      },
    ],
  },
  {
    type: 'Lost/Damaged ID Replacement',
    badge: '$25 USD',
    badgeColor: 'bg-zim-red',
    icon: AlertTriangle,
    eligibility: [
      'Previous ID holder',
      'ID lost, stolen, or damaged beyond use',
      'Police report filed (for lost/stolen IDs)',
    ],
    documents: [
      {
        name: 'Police Report',
        description: 'Official police report for lost or stolen ID',
        required: true,
      },
      {
        name: 'Birth Certificate',
        description: 'Original or certified copy',
        required: true,
      },
      {
        name: 'Affidavit',
        description: 'Sworn statement explaining circumstances of loss/damage',
        required: true,
      },
      {
        name: 'Proof of Residence',
        description: 'Current utility bill or lease agreement',
        required: true,
      },
      {
        name: 'Damaged ID',
        description: 'Remnants of damaged ID (if applicable)',
        required: false,
      },
    ],
  },
];

const generalRequirements = [
  'All documents must be original or certified copies',
  'Foreign documents must be translated and authenticated',
  'Photographs must be recent (taken within 6 months)',
  'Applicants must appear in person for biometric capture',
  'Processing fees are non-refundable',
  'Additional documents may be requested during processing',
];

// Animation variants
const pageVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 },
  },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
    },
  },
  hover: {
    y: -5,
    scale: 1.02,
    transition: {
      duration: 0.3,
    },
  },
};

const iconVariants = {
  hidden: { scale: 0, rotate: -180 },
  visible: {
    scale: 1,
    rotate: 0,
    transition: {
      duration: 0.6,
      delay: 0.2,
    },
  },
  hover: {
    scale: 1.1,
    rotate: 5,
    transition: {
      duration: 0.3,
    },
  },
};

export default function RequirementsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-green-50/20">
      <Header />

      <main className="py-20">
        <div className="container mx-auto px-4">
          {/* Header Section */}
          <motion.div
            className="text-center space-y-6 mb-20"
            variants={pageVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-green-600 text-white px-6 py-2 rounded-full text-sm font-medium mb-4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Shield className="w-4 h-4" />
              <span>Official Government Requirements</span>
            </motion.div>

            <motion.h1
              className="text-4xl lg:text-6xl font-bold bg-gradient-to-r from-slate-800 via-blue-800 to-green-800 bg-clip-text text-transparent leading-tight"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              Application Requirements
            </motion.h1>

            <motion.p
              className="text-xl lg:text-2xl text-slate-600 max-w-4xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
            >
              Complete guide to documents and eligibility criteria for each type
              of National ID application. Ensure you have all required documents
              before visiting our offices.
            </motion.p>

            <motion.div
              className="flex flex-wrap justify-center gap-4 mt-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.7 }}
            >
              <div className="flex items-center space-x-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-lg shadow-sm border border-green-100">
                <BookOpen className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-slate-700">
                  Comprehensive Guide
                </span>
              </div>
              <div className="flex items-center space-x-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-lg shadow-sm border border-blue-100">
                <Star className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-slate-700">
                  Updated 2025
                </span>
              </div>
            </motion.div>
          </motion.div>

          {/* Requirements by Type */}
          <motion.div
            className="space-y-16 mb-20"
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
          >
            {requirements.map((req, index) => (
              <motion.div
                key={index}
                variants={cardVariants}
                whileHover="hover"
                className="group"
              >
                <Card className="relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-500">
                  {/* Gradient Background */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 via-transparent to-green-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  <CardHeader className="relative pb-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-6">
                        <motion.div
                          className="relative w-16 h-16 bg-gradient-to-br from-blue-500 to-green-500 rounded-2xl flex items-center justify-center shadow-lg"
                          variants={iconVariants}
                          whileHover="hover"
                        >
                          <req.icon className="w-8 h-8 text-white" />
                          <div className="absolute inset-0 bg-white/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </motion.div>
                        <div>
                          <CardTitle className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                            {req.type}
                          </CardTitle>
                          <p className="text-slate-500 mt-1">
                            Complete requirements checklist
                          </p>
                        </div>
                      </div>
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                      >
                        <Badge
                          className={`${req.badgeColor} text-white px-4 py-2 text-lg font-bold shadow-lg hover:shadow-xl transition-shadow duration-300`}
                        >
                          {req.badge}
                        </Badge>
                      </motion.div>
                    </div>
                  </CardHeader>

                  <CardContent className="relative space-y-10">
                    {/* Eligibility */}
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.6, delay: 0.4 + index * 0.1 }}
                    >
                      <div className="flex items-center space-x-3 mb-6">
                        <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                          <CheckCircle className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800">
                          Eligibility Criteria
                        </h3>
                      </div>
                      <div className="grid gap-3 pl-11">
                        {req.eligibility.map((criteria, idx) => (
                          <motion.div
                            key={idx}
                            className="flex items-start space-x-3 p-3 rounded-lg bg-green-50/50 border border-green-100/50 hover:bg-green-50 transition-colors duration-300"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.4,
                              delay: 0.5 + idx * 0.1,
                            }}
                          >
                            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                            <span className="text-slate-700 font-medium">
                              {criteria}
                            </span>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>

                    {/* Required Documents */}
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.6, delay: 0.6 + index * 0.1 }}
                    >
                      <div className="flex items-center space-x-3 mb-6">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                          <FileText className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800">
                          Required Documents
                        </h3>
                      </div>
                      <div className="grid lg:grid-cols-2 gap-4 pl-11">
                        {req.documents.map((doc, idx) => (
                          <motion.div
                            key={idx}
                            className="group/doc relative p-5 rounded-xl bg-gradient-to-br from-white to-slate-50/50 border border-slate-200/50 hover:shadow-lg hover:border-blue-200 transition-all duration-300"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.4,
                              delay: 0.7 + idx * 0.1,
                            }}
                            whileHover={{ scale: 1.02 }}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="font-bold text-slate-800 group-hover/doc:text-blue-800 transition-colors duration-300">
                                {doc.name}
                              </h4>
                              <Badge
                                variant={doc.required ? 'default' : 'secondary'}
                                className={`text-xs font-bold ${
                                  doc.required
                                    ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white'
                                    : 'bg-gradient-to-r from-slate-400 to-slate-500 text-white'
                                }`}
                              >
                                {doc.required ? 'Required' : 'Optional'}
                              </Badge>
                            </div>
                            <p className="text-slate-600 leading-relaxed group-hover/doc:text-slate-700 transition-colors duration-300">
                              {doc.description}
                            </p>
                            <div className="absolute top-3 right-3 opacity-0 group-hover/doc:opacity-100 transition-opacity duration-300">
                              <ArrowRight className="w-4 h-4 text-blue-500" />
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          {/* General Requirements */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            <Card className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-orange-50/50 to-red-50/30 border-0 shadow-xl">
              {/* Animated Background Pattern */}
              <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,165,0,0.3)_1px,transparent_0)] bg-[length:20px_20px]" />
              </div>

              <CardHeader className="relative">
                <CardTitle className="flex items-center space-x-4 text-slate-800">
                  <motion.div
                    className="w-12 h-12 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg"
                    initial={{ rotate: -180, scale: 0 }}
                    animate={{ rotate: 0, scale: 1 }}
                    transition={{ duration: 0.6, delay: 1 }}
                  >
                    <Clock className="w-6 h-6 text-white" />
                  </motion.div>
                  <div>
                    <span className="text-2xl font-bold">
                      General Requirements & Important Notes
                    </span>
                    <p className="text-slate-600 font-normal text-base mt-1">
                      Please read carefully before submitting your application
                    </p>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="relative">
                <div className="grid gap-4">
                  {generalRequirements.map((req, index) => (
                    <motion.div
                      key={index}
                      className="flex items-start space-x-4 p-4 rounded-lg bg-white/60 backdrop-blur-sm border border-orange-100/50 hover:bg-white/80 hover:border-orange-200 transition-all duration-300"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: 1.2 + index * 0.1 }}
                    >
                      <div className="w-6 h-6 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-white" />
                      </div>
                      <span className="text-slate-700 font-medium leading-relaxed">
                        {req}
                      </span>
                    </motion.div>
                  ))}
                </div>

                {/* Call to Action */}
                <motion.div
                  className="mt-8 p-6 bg-gradient-to-r from-blue-600 to-green-600 rounded-xl text-white text-center"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 1.5 }}
                >
                  <h4 className="text-xl font-bold mb-2">Ready to Apply?</h4>
                  <p className="text-blue-100 mb-4">
                    Visit your nearest registration office with all required
                    documents
                  </p>
                  <div className="flex justify-center space-x-4">
                    <motion.button
                      className="bg-white/20 backdrop-blur-sm text-white px-6 py-2 rounded-lg font-medium hover:bg-white/30 transition-colors duration-300"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Find Office Locations
                    </motion.button>
                    <motion.button
                      className="bg-white text-blue-600 px-6 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors duration-300"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Start Application
                    </motion.button>
                  </div>
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
