import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface UserProfile {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
}

interface ApplicationData {
  id?: string;
  type?: string;
  status?: string;
  progress?: number;
}

interface ChatContext {
  currentFlow?: string;
  userProfile?: UserProfile;
  applicationData?: ApplicationData;
}

interface ChatResponse {
  message: string;
  type?: 'text' | 'quick_reply' | 'card' | 'action';
  metadata?: {
    suggestions?: string[];
    cards?: Array<{
      title: string;
      description: string;
      action?: string;
      icon?: string;
    }>;
    actions?: Array<{
      label: string;
      action: string;
      variant?: 'default' | 'outline' | 'secondary';
    }>;
  };
  context?: ChatContext;
}

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function POST(request: NextRequest) {
  // Handle CORS preflight
  if (request.method === 'OPTIONS') {
    return new NextResponse(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  try {
    const contentType = request.headers.get('content-type');
    if (!contentType?.includes('application/json')) {
      return new NextResponse(
        JSON.stringify({ error: 'Content-Type must be application/json' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const body = await request.json();

    // Validate messages array
    if (!body?.messages || !Array.isArray(body.messages)) {
      return new NextResponse(
        JSON.stringify({ error: 'Messages array is required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Extract conversation data
    const messages = body.messages;
    const context = body.context || {};
    const user = body.user;

    // Extract last user message
    const userMessages = messages.filter(
      (msg: ChatMessage) => msg.role === 'user'
    );
    const lastUserMessage = userMessages[userMessages.length - 1]?.content;

    if (!lastUserMessage?.trim()) {
      return new NextResponse(
        JSON.stringify({ error: 'No valid user message found' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Generate enhanced response
    const response = getEnhancedResponse(
      lastUserMessage.trim(),
      messages,
      context,
      user
    );

    return new NextResponse(JSON.stringify(response), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return new NextResponse(
      JSON.stringify({
        message: `🚨 I'm experiencing technical difficulties right now. 

**While I'm offline, here's what you can do:**

🆔 **First-time ID**: Free application, need birth certificate + proof of residence
🔄 **Renewal**: $5 fee, bring current ID + new photo  
🔃 **Replacement**: $10 fee, need police report + affidavit
📍 **Offices**: Harare Central, Bulawayo, Mutare, Gweru, Masvingo
💳 **Payments**: EcoCash, InnBucks, Visa/Mastercard accepted

**Emergency Contact**: +263 4 794 571

I'll be back online shortly! Please try again in a few moments.`,
        type: 'text',
        metadata: {
          suggestions: [
            '🆔 New Application',
            '🔄 Renewal Info',
            '📍 Find Office',
            '💰 Check Fees',
          ],
        },
        error: true,
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
}

// Enhanced intelligent response system with context awareness
function getEnhancedResponse(
  message: string,
  conversationHistory: ChatMessage[],
  context: ChatContext,
  user?: UserProfile
): ChatResponse {
  const lowerMessage = message.toLowerCase();

  // Personalization based on user context
  const userName = user?.name?.split(' ')[0] || 'there';
  const greeting = getTimeBasedGreeting();

  // Intent detection with advanced pattern matching
  const intent = detectUserIntent(lowerMessage, conversationHistory);

  // Context-aware responses
  switch (intent) {
    case 'application_start':
      return getApplicationStartResponse(userName);

    case 'document_requirements':
      return getDocumentRequirementsResponse();

    case 'fees_payment':
      return getFeesPaymentResponse();

    case 'appointment_booking':
      return getAppointmentResponse();

    case 'office_locations':
      return getOfficeLocationsResponse();

    case 'status_tracking':
      return getStatusTrackingResponse(user);

    case 'digital_id':
      return getDigitalIdResponse();

    case 'renewal_process':
      return getRenewalProcessResponse();

    case 'mobile_payments':
      return getMobilePaymentResponse();

    case 'emergency_help':
      return getEmergencyHelpResponse();

    case 'greeting':
      return getGreetingResponse(userName, greeting);

    case 'troubleshooting':
      return getTroubleshootingResponse();

    default:
      return getDefaultResponse(userName, greeting);
  }
}

// Intelligent intent detection
function detectUserIntent(message: string, history: ChatMessage[]): string {
  // Check conversation context for better intent detection
  const recentMessages = history
    .slice(-3)
    .map((m) => m.content.toLowerCase())
    .join(' ');

  // Greeting patterns
  if (
    /^(hi|hello|hey|good\s+(morning|afternoon|evening)|greetings)/i.test(
      message
    )
  ) {
    return 'greeting';
  }

  // Application start intent
  if (/(apply|application|start|begin|new\s+id|first.time)/i.test(message)) {
    return 'application_start';
  }

  // Document requirements
  if (
    /(document|requirement|need|what.*do.*i.*need|paperwork|certificate)/i.test(
      message
    )
  ) {
    return 'document_requirements';
  }

  // Fees and payment
  if (/(cost|fee|price|pay|money|much|expensive|cheap)/i.test(message)) {
    return 'fees_payment';
  }

  // Appointment booking
  if (
    /(appointment|book|schedule|visit|office.*time|when.*can)/i.test(message)
  ) {
    return 'appointment_booking';
  }

  // Office locations
  if (
    /(office|location|address|where|near|closest|find.*office)/i.test(message)
  ) {
    return 'office_locations';
  }

  // Status tracking
  if (
    /(status|track|progress|check|where.*is.*my|application.*status)/i.test(
      message
    )
  ) {
    return 'status_tracking';
  }

  // Digital ID
  if (/(digital|download|qr|online.*id|mobile.*id)/i.test(message)) {
    return 'digital_id';
  }

  // Renewal process
  if (/(renew|renewal|expire|expired|old.*id)/i.test(message)) {
    return 'renewal_process';
  }

  // Mobile payments
  if (/(ecocash|innbucks|mobile.*money|mobile.*pay)/i.test(message)) {
    return 'mobile_payments';
  }

  // Emergency/urgent help
  if (/(urgent|emergency|help|problem|issue|stuck|error)/i.test(message)) {
    return 'emergency_help';
  }

  // Troubleshooting
  if (/(not.*work|broken|error|fail|can't|unable|trouble)/i.test(message)) {
    return 'troubleshooting';
  }

  return 'general';
}

// Time-based greeting
function getTimeBasedGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

// Response generators
function getApplicationStartResponse(userName: string): ChatResponse {
  return {
    message: `${getTimeBasedGreeting()} ${userName}! 🌟 I'm excited to help you apply for your Zimbabwe National ID!

Let me guide you through the process step by step:`,
    type: 'card',
    metadata: {
      cards: [
        {
          title: '🆔 First-time Application',
          description: 'FREE for citizens 16+ years old',
          action: 'first_time_details',
          icon: 'FileText',
        },
        {
          title: '🔄 ID Renewal',
          description: '$5 USD - Quick 7-14 days process',
          action: 'renewal_details',
          icon: 'Clock',
        },
        {
          title: '🔃 Lost/Damaged ID',
          description: '$10 USD - Replacement service',
          action: 'replacement_details',
          icon: 'AlertCircle',
        },
      ],
      suggestions: [
        'What documents do I need?',
        'How long does it take?',
        'Where do I apply?',
        'Show me the process',
      ],
    },
    context: {
      currentFlow: 'application_selection',
    },
  };
}

function getDocumentRequirementsResponse(): ChatResponse {
  return {
    message: `📋 **Document Requirements for Zimbabwe National ID**

Here's exactly what you need based on your application type:`,
    type: 'card',
    metadata: {
      cards: [
        {
          title: '🆔 First-time Application',
          description: 'Birth certificate, proof of residence, passport photos',
          action: 'first_time_docs',
          icon: 'FileText',
        },
        {
          title: '🔄 ID Renewal',
          description: 'Current/expired ID, new photos, proof of residence',
          action: 'renewal_docs',
          icon: 'Clock',
        },
        {
          title: '🔃 Lost/Damaged ID',
          description: 'Police report, affidavit, photos, proof of residence',
          action: 'replacement_docs',
          icon: 'AlertCircle',
        },
      ],
      actions: [
        {
          label: '📤 Document Upload Tips',
          action: 'upload_tips',
          variant: 'outline',
        },
        {
          label: '✅ Document Checklist',
          action: 'document_checklist',
          variant: 'secondary',
        },
      ],
      suggestions: [
        'Document format requirements',
        'Where to get birth certificate',
        'Proof of residence examples',
        'Photo specifications',
      ],
    },
  };
}

function getFeesPaymentResponse(): ChatResponse {
  return {
    message: `💰 **Zimbabwe National ID Fees & Payment Options**

Transparent pricing with multiple payment methods:

**💸 Application Fees:**
🆓 **First-time ID**: Completely FREE for citizens 16+ years
💵 **ID Renewal**: $5.00 USD
💵 **Lost/Damaged Replacement**: $10.00 USD
⚡ **Express Service**: +$10.00 USD (same-day processing)

**📱 Payment Methods:**`,
    type: 'card',
    metadata: {
      cards: [
        {
          title: '📱 EcoCash',
          description: 'Instant mobile money payments',
          action: 'ecocash_payment',
          icon: 'CreditCard',
        },
        {
          title: '📱 InnBucks',
          description: 'Secure mobile wallet payments',
          action: 'innbucks_payment',
          icon: 'CreditCard',
        },
        {
          title: '💳 Bank Cards',
          description: 'Visa, Mastercard accepted',
          action: 'card_payment',
          icon: 'CreditCard',
        },
      ],
      suggestions: [
        'How to pay with EcoCash',
        'Payment security',
        'Refund policy',
        'Express service details',
      ],
    },
  };
}

function getAppointmentResponse(): ChatResponse {
  return {
    message: `📅 **Booking Your Biometric Appointment**

Schedule your visit for fingerprints and photo capture:

**📋 When to Book:**
• After application approval notification
• Within 30 days of approval
• Choose convenient date and time

**🏢 Available Locations:**
• Harare Central Registry
• Bulawayo Main Office
• Mutare Registry Office
• Gweru Branch Office
• Masvingo Registry

**⏰ Office Hours:** Monday-Friday, 8:00 AM - 4:30 PM`,
    type: 'card',
    metadata: {
      cards: [
        {
          title: '📅 Book New Appointment',
          description: 'Schedule your biometric collection',
          action: 'book_appointment',
          icon: 'Clock',
        },
        {
          title: '🔄 Reschedule Appointment',
          description: 'Change existing appointment',
          action: 'reschedule_appointment',
          icon: 'Clock',
        },
        {
          title: '❌ Cancel Appointment',
          description: 'Cancel and rebook later',
          action: 'cancel_appointment',
          icon: 'AlertCircle',
        },
      ],
      suggestions: [
        'What to bring to appointment',
        'Appointment confirmation',
        'Rescheduling policy',
        'Office directions',
      ],
    },
  };
}

function getOfficeLocationsResponse(): ChatResponse {
  return {
    message: `📍 **Zimbabwe Registry Office Locations**

Find the most convenient office for your visit:`,
    type: 'card',
    metadata: {
      cards: [
        {
          title: '🏢 Harare Central Registry',
          description: 'Corner 1st St & Nelson Mandela Ave • +263 4 794 571',
          action: 'harare_office',
          icon: 'MapPin',
        },
        {
          title: '🏢 Bulawayo Main Office',
          description: 'Tredgold Building, 8th Avenue • +263 9 883 914',
          action: 'bulawayo_office',
          icon: 'MapPin',
        },
        {
          title: '🏢 Mutare Registry',
          description: 'Civic Centre, Herbert Chitepo St • +263 20 64775',
          action: 'mutare_office',
          icon: 'MapPin',
        },
        {
          title: '🏢 All Locations',
          description: 'View complete list with directions',
          action: 'all_offices',
          icon: 'MapPin',
        },
      ],
      actions: [
        {
          label: '🕒 Office Hours',
          action: 'office_hours',
          variant: 'outline',
        },
        {
          label: '🚗 Get Directions',
          action: 'get_directions',
          variant: 'secondary',
        },
      ],
      suggestions: [
        'Book appointment',
        'Office contact numbers',
        'Operating hours',
        'Parking availability',
      ],
    },
  };
}

function getStatusTrackingResponse(user?: UserProfile): ChatResponse {
  const userName = user?.name?.split(' ')[0] || 'there';

  return {
    message: `📊 **Track Your Application Status**

${userName}, here's how to monitor your ID application progress:

**📱 Real-time Tracking:**
✅ **Submitted** → 🔍 **Under Review** → ✅ **Approved** → 📸 **Biometric Pending** → ⚙️ **Processing** → 📋 **Ready** → 🎉 **Completed**`,
    type: 'action',
    metadata: {
      actions: [
        {
          label: '🔍 Check My Status',
          action: 'check_status',
          variant: 'default',
        },
        {
          label: '📧 Get Email Updates',
          action: 'email_updates',
          variant: 'outline',
        },
        {
          label: '📱 SMS Notifications',
          action: 'sms_updates',
          variant: 'outline',
        },
      ],
      suggestions: [
        'Typical processing times',
        'What if my application is delayed?',
        'How to update my details',
        'Cancel application',
      ],
    },
  };
}

function getDigitalIdResponse(): ChatResponse {
  return {
    message: `📱 **Your Digital Zimbabwe National ID**

Revolutionary digital ID technology for the modern citizen:

**🌟 Features:**
• 📱 Mobile-friendly PDF and PNG formats
• 🔒 Secure QR code for instant verification  
• ✅ Legally valid for most government services
• 🌐 24/7 online access
• 🔐 Tamper-proof digital seal`,
    type: 'card',
    metadata: {
      cards: [
        {
          title: '📥 Download Digital ID',
          description: 'Get your official digital ID instantly',
          action: 'download_digital_id',
          icon: 'CheckCircle2',
        },
        {
          title: '🔍 Verify Digital ID',
          description: 'Check any digital ID authenticity',
          action: 'verify_digital_id',
          icon: 'CheckCircle2',
        },
      ],
      suggestions: [
        'Digital ID uses',
        'QR code security',
        'Mobile app download',
        'Print digital ID',
      ],
    },
  };
}

function getRenewalProcessResponse(): ChatResponse {
  return {
    message: `🔄 **ID Renewal Made Simple**

Renew your Zimbabwe National ID quickly and easily:

**⏰ When to Renew:**
• 6 months before expiry (recommended)
• When your ID is damaged or worn
• After name changes (marriage, etc.)

**💵 Renewal Fee:** $5.00 USD

**⚡ Express Option:** +$10.00 USD (same-day service)`,
    type: 'card',
    metadata: {
      cards: [
        {
          title: '🔄 Standard Renewal',
          description: '$5 USD • 7-14 days processing',
          action: 'standard_renewal',
          icon: 'Clock',
        },
        {
          title: '⚡ Express Renewal',
          description: '$15 USD • Same-day processing',
          action: 'express_renewal',
          icon: 'Clock',
        },
      ],
      suggestions: [
        'Required documents for renewal',
        'How to check expiry date',
        'Name change process',
        'Express service availability',
      ],
    },
  };
}

function getMobilePaymentResponse(): ChatResponse {
  return {
    message: `📱 **Mobile Money Payments - EcoCash & InnBucks**

Pay securely with your mobile wallet:

**💚 EcoCash Payment Process:**
1️⃣ Select EcoCash at checkout
2️⃣ Enter your EcoCash number
3️⃣ Approve USSD prompt on your phone
4️⃣ Enter EcoCash PIN to confirm
5️⃣ Instant payment confirmation

**💙 InnBucks Payment Process:**
1️⃣ Choose InnBucks option
2️⃣ Enter your mobile number
3️⃣ Approve payment request
4️⃣ Enter InnBucks PIN
5️⃣ Receive SMS confirmation`,
    type: 'action',
    metadata: {
      actions: [
        {
          label: '💚 EcoCash Guide',
          action: 'ecocash_guide',
          variant: 'default',
        },
        {
          label: '💙 InnBucks Guide',
          action: 'innbucks_guide',
          variant: 'default',
        },
        {
          label: '🔒 Payment Security',
          action: 'payment_security',
          variant: 'outline',
        },
      ],
      suggestions: [
        'Payment failed, what to do?',
        'Refund policy',
        'Transaction limits',
        'Customer support',
      ],
    },
  };
}

function getEmergencyHelpResponse(): ChatResponse {
  return {
    message: `🚨 **Emergency eID Support**

I'm here to help resolve your urgent issue immediately:

**📞 Immediate Contact:**
• **Hotline**: +263 4 794 571
• **WhatsApp**: +263 77 123 4567  
• **Email**: support@eid.gov.zw

**🕒 Emergency Hours:**
Monday-Friday: 8:00 AM - 5:00 PM
Saturday: 8:00 AM - 1:00 PM

**🚨 Common Urgent Issues:**`,
    type: 'card',
    metadata: {
      cards: [
        {
          title: '🆔 Lost ID Replacement',
          description: 'Urgent ID replacement for travel',
          action: 'urgent_replacement',
          icon: 'AlertCircle',
        },
        {
          title: '💳 Payment Problems',
          description: 'Payment failed or double charged',
          action: 'payment_issue',
          icon: 'CreditCard',
        },
        {
          title: '📅 Appointment Issues',
          description: 'Missed or need to reschedule',
          action: 'appointment_issue',
          icon: 'Clock',
        },
        {
          title: '🔧 Technical Support',
          description: 'Portal not working properly',
          action: 'technical_support',
          icon: 'AlertCircle',
        },
      ],
      suggestions: [
        'Speak to human agent',
        'Escalate complaint',
        'Emergency contact',
        'Office locations',
      ],
    },
  };
}

function getGreetingResponse(userName: string, greeting: string): ChatResponse {
  return {
    message: `${greeting} ${userName}! 🌟 Welcome back to your Zimbabwe eID Portal assistant!

I'm here to make your National ID journey smooth and hassle-free. Whether you're applying for the first time, renewing, or need help with any eID services, I've got you covered!

**🚀 What can I help you with today?**`,
    type: 'card',
    metadata: {
      cards: [
        {
          title: '🆔 New Application',
          description: 'Apply for your first National ID',
          action: 'start_application',
          icon: 'FileText',
        },
        {
          title: '🔄 Renewal Service',
          description: 'Renew your existing ID',
          action: 'renew_id',
          icon: 'Clock',
        },
        {
          title: '📍 Find Offices',
          description: 'Locate nearest registry office',
          action: 'find_offices',
          icon: 'MapPin',
        },
        {
          title: '💰 Check Fees',
          description: 'View costs and payment options',
          action: 'check_fees',
          icon: 'CreditCard',
        },
      ],
      suggestions: [
        'What documents do I need?',
        'How long does processing take?',
        'Track my application',
        'Download digital ID',
      ],
    },
  };
}

function getTroubleshootingResponse(): ChatResponse {
  return {
    message: `🔧 **Technical Troubleshooting Support**

Let me help resolve your technical issue quickly:

**🔍 Common Issues & Solutions:**

**📱 Portal Access Issues:**
• Clear browser cache and cookies
• Try incognito/private browsing mode
• Check internet connection
• Update your browser

**📤 Upload Problems:**
• Ensure files are under 5MB
• Use PDF, JPG, or PNG formats
• Check document clarity
• Try different browser

**💳 Payment Failures:**
• Verify mobile number
• Check account balance
• Try different payment method
• Contact payment provider`,
    type: 'action',
    metadata: {
      actions: [
        {
          label: '🔄 Reset My Session',
          action: 'reset_session',
          variant: 'default',
        },
        {
          label: '📞 Technical Support',
          action: 'tech_support',
          variant: 'outline',
        },
        {
          label: '📧 Report Bug',
          action: 'report_bug',
          variant: 'secondary',
        },
      ],
      suggestions: [
        'Clear browser cache',
        'Supported browsers',
        'Mobile app download',
        'System requirements',
      ],
    },
  };
}

function getDefaultResponse(userName: string, greeting: string): ChatResponse {
  return {
    message: `${greeting} ${userName}! 👋 

I'm your intelligent Zimbabwe eID Portal assistant, powered by AI to provide you with instant, accurate information about National ID services.

**🧠 I can help you with:**
• 🆔 ID Applications (first-time, renewal, replacement)
• 📋 Document requirements and specifications
• 💰 Fees, payments, and mobile money
• 📅 Appointment booking and scheduling
• 📍 Office locations and contact details
• 📊 Application status tracking
• 📱 Digital ID download and usage
• 🔧 Technical support and troubleshooting

**💡 Quick Tips:**
• Ask specific questions for detailed help
• Use keywords like "documents", "fees", "offices"
• I remember our conversation context
• Available 24/7 for instant assistance

**What would you like to know about Zimbabwe eID services?**`,
    type: 'quick_reply',
    metadata: {
      suggestions: [
        '🆔 Apply for new ID',
        '🔄 Renew my ID',
        '📋 Required documents',
        '💰 Check fees',
        '📍 Find nearest office',
        '📊 Track application',
        '📱 Download digital ID',
        '🔧 Technical help',
      ],
    },
  };
}
