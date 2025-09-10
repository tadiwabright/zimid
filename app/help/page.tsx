'use client';

import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Phone,
  Mail,
  MessageCircle,
  Clock,
  HelpCircle,
  FileText,
  Users,
  AlertCircle,
  Award,
  Star,
  Sparkles,
  Shield,
  HeadphonesIcon,
  Send,
  Info,
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState } from 'react';

const faqs = [
  {
    question: 'How long does it take to process my ID application?',
    answer:
      "Processing times vary by application type: First-time applications take 5-7 working days, renewals take 3-5 working days, and replacements take 7-10 working days. You'll receive email updates throughout the process.",
  },
  {
    question: 'Can I track my application status online?',
    answer:
      "Yes! Once you submit your application, you'll receive a tracking number. You can check your status anytime by logging into your dashboard or using our tracking tool on the homepage.",
  },
  {
    question: 'What if I made an error in my application?',
    answer:
      'Minor errors can be corrected during your biometric appointment. For major changes, you may need to submit a new application. Contact our support team immediately if you notice any errors.',
  },
  {
    question: 'Do I need to visit an office for my application?',
    answer:
      'Yes, all applicants must visit a registrar office for biometric collection (fingerprints and photo). However, you can complete the initial application and document upload online to save time.',
  },
  {
    question: 'What payment methods are accepted?',
    answer:
      'We accept cash, debit cards, credit cards, and mobile money payments (EcoCash, OneMoney). Payment is required before biometric collection for paid services.',
  },
  {
    question: 'Can someone else collect my ID on my behalf?',
    answer:
      "No, National IDs must be collected in person by the applicant. You'll need to bring your receipt and a form of identification when collecting your ID.",
  },
  {
    question: 'What if my documents are in a foreign language?',
    answer:
      'All foreign documents must be translated into English by a certified translator and authenticated by the relevant embassy or high commission.',
  },
  {
    question: 'How do I report a lost or stolen ID?',
    answer:
      "Report lost or stolen IDs to the nearest police station immediately. You'll need the police report to apply for a replacement ID through our online portal.",
  },
];

const contactMethods = [
  {
    icon: Phone,
    title: 'Phone Support',
    description: 'Speak with our support team',
    contact: '+263 4 123-4567',
    hours: 'Mon-Fri: 8:00 AM - 5:00 PM',
    color: 'text-zim-green',
  },
  {
    icon: Mail,
    title: 'Email Support',
    description: 'Send us your questions',
    contact: 'support@zimeid.gov.zw',
    hours: 'Response within 24 hours',
    color: 'text-zim-red',
  },
  {
    icon: MessageCircle,
    title: 'Live Chat',
    description: 'Chat with our AI assistant',
    contact: 'Available on all pages',
    hours: '24/7 Available',
    color: 'text-zim-yellow',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.8,
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
  },
};

const cardHoverVariants = {
  initial: { scale: 1, y: 0 },
  hover: {
    scale: 1.02,
    y: -5,
    transition: { duration: 0.3 },
  },
};

export default function HelpPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
    console.log('Form submitted:', formData);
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

      <Header />

      <motion.main
        className="py-20 relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="container mx-auto px-4">
          {/* Government Badge */}
          <motion.div
            className="flex justify-center mb-8"
            variants={itemVariants}
          >
            <div className="bg-gradient-to-r from-zim-green to-zim-green/80 text-white px-6 py-3 rounded-full flex items-center gap-2 shadow-lg border border-zim-green/20">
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
          </motion.div>

          {/* Enhanced Header */}
          <motion.div
            className="text-center space-y-4 mb-16"
            variants={itemVariants}
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-zim-green via-zim-green to-emerald-700 bg-clip-text text-transparent">
              Help & Support
            </h1>
            <div className="relative inline-block">
              <p className="text-xl text-gray-600 mb-6 max-w-3xl mx-auto leading-relaxed">
                Find answers to common questions or get in touch with our
                support team for personalized assistance.
              </p>
              <motion.div
                className="absolute -top-2 -right-2"
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              >
                <Sparkles className="w-6 h-6 text-zim-yellow" />
              </motion.div>
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-12">
            {/* FAQ Section */}
            <motion.div className="lg:col-span-2" variants={itemVariants}>
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-zim-black mb-4 flex items-center">
                  <HelpCircle className="w-6 h-6 mr-3 text-zim-green" />
                  Frequently Asked Questions
                </h2>
                <p className="text-gray-600">
                  Find quick answers to the most common questions about our
                  services.
                </p>
              </div>

              <Accordion type="single" collapsible className="space-y-4">
                {faqs.map((faq, index) => (
                  <AccordionItem
                    key={index}
                    value={`item-${index}`}
                    className="border rounded-lg px-4 bg-white/50 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-300"
                  >
                    <AccordionTrigger className="text-left hover:text-zim-green font-medium">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-gray-600 pb-4 leading-relaxed">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>

              {/* Contact Form */}
              <motion.div variants={itemVariants}>
                <Card className="mt-12 shadow-xl border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader className="bg-gradient-to-r from-zim-green/5 to-zim-yellow/5 border-b">
                    <CardTitle className="text-zim-black flex items-center text-xl">
                      <MessageCircle className="w-6 h-6 mr-3 text-zim-green" />
                      Still Need Help?
                    </CardTitle>
                    <p className="text-gray-600">
                      Send us a message and we&apos;ll get back to you within 24
                      hours.
                    </p>
                  </CardHeader>
                  <CardContent className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label
                            htmlFor="name"
                            className="text-sm font-medium text-gray-700"
                          >
                            Full Name
                          </Label>
                          <Input
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="Enter your full name"
                            className="focus:ring-2 focus:ring-zim-green/20 focus:border-zim-green"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label
                            htmlFor="email"
                            className="text-sm font-medium text-gray-700"
                          >
                            Email Address
                          </Label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder="Enter your email"
                            className="focus:ring-2 focus:ring-zim-green/20 focus:border-zim-green"
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label
                          htmlFor="message"
                          className="text-sm font-medium text-gray-700"
                        >
                          Message
                        </Label>
                        <Textarea
                          id="message"
                          name="message"
                          value={formData.message}
                          onChange={handleInputChange}
                          placeholder="Describe your issue or question..."
                          rows={4}
                          className="focus:ring-2 focus:ring-zim-green/20 focus:border-zim-green"
                          required
                        />
                      </div>
                      <Button
                        type="submit"
                        className="w-full md:w-auto"
                        variant="ghost"
                        style={{
                          backgroundColor: '#007854',
                          color: 'white',
                          border: 'none',
                        }}
                      >
                        <Send className="w-4 h-4 mr-2" />
                        Send Message
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>

            {/* Contact Methods Sidebar */}
            <motion.div className="space-y-6" variants={itemVariants}>
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-zim-black mb-4 flex items-center">
                  <HeadphonesIcon className="w-6 h-6 mr-3 text-zim-green" />
                  Contact Us
                </h2>
                <p className="text-gray-600">
                  Choose your preferred way to reach our support team.
                </p>
              </div>

              <div className="space-y-4">
                {contactMethods.map((method, index) => (
                  <motion.div
                    key={index}
                    variants={cardHoverVariants}
                    initial="initial"
                    whileHover="hover"
                  >
                    <Card className="p-6 cursor-pointer transition-all duration-300 hover:shadow-lg bg-white/80 backdrop-blur-sm border-0 shadow-md">
                      <div className="flex items-start space-x-4">
                        <div
                          className={`p-3 rounded-full bg-gray-50 ${method.color}`}
                        >
                          <method.icon className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-zim-black mb-1">
                            {method.title}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2">
                            {method.description}
                          </p>
                          <p className="text-sm font-medium text-zim-green mb-1">
                            {method.contact}
                          </p>
                          <div className="flex items-center text-xs text-gray-500">
                            <Clock className="w-3 h-3 mr-1" />
                            {method.hours}
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>

              {/* Quick Tips */}
              <motion.div variants={itemVariants}>
                <Card className="p-6 bg-gradient-to-br from-zim-green/5 to-zim-yellow/5 border-0 shadow-md">
                  <div className="flex items-start space-x-3">
                    <Info className="w-5 h-5 text-zim-green mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold text-zim-black mb-2">
                        Quick Tips
                      </h3>
                      <ul className="text-sm text-gray-600 space-y-1">
                        <li>• Have your reference number ready</li>
                        <li>• Check our FAQ before contacting support</li>
                        <li>• Business hours: Mon-Fri 8AM-5PM</li>
                        <li>• Emergency support available 24/7</li>
                      </ul>
                    </div>
                  </div>
                </Card>
              </motion.div>

              {/* Emergency Contacts */}
              <motion.div variants={itemVariants}>
                <Card className="p-6 bg-gradient-to-br from-zim-red/5 to-red-50 border-0 shadow-md">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-zim-red mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold text-zim-black mb-2">
                        Emergency
                      </h3>
                      <p className="text-sm text-gray-600 mb-3">
                        For urgent ID-related emergencies or lost/stolen
                        documents
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        style={{
                          backgroundColor: '#CE1126',
                          color: 'white',
                          border: 'none',
                        }}
                      >
                        <Phone className="w-4 h-4 mr-2" />
                        Emergency Line
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            </motion.div>
          </div>

          {/* Additional Resources */}
          <motion.div className="mt-16 text-center" variants={itemVariants}>
            <div className="bg-gradient-to-r from-zim-green/5 via-white to-zim-yellow/5 rounded-2xl p-8 border">
              <h2 className="text-2xl font-bold text-zim-black mb-4">
                Additional Resources
              </h2>
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                Explore our comprehensive guides and documentation for more
                detailed information.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/services">
                  <Button
                    variant="ghost"
                    style={{
                      backgroundColor: '#007854',
                      color: 'white',
                      border: 'none',
                    }}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    User Guide
                  </Button>
                </Link>
                <Link href="/offices">
                  <Button
                    variant="ghost"
                    style={{
                      backgroundColor: '#FFC72C',
                      color: '#000000',
                      border: 'none',
                    }}
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Find Office
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  style={{
                    backgroundColor: '#CE1126',
                    color: 'white',
                    border: 'none',
                  }}
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Security Guide
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.main>

      <Footer />
    </div>
  );
}
