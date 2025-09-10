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

While I'm offline, here's what you can do:

🆔 First-time ID: Free application, need birth certificate + proof of residence
🔄 Renewal: $5 fee, bring current ID + new photo  
🔃 Replacement: $10 fee, need police report + affidavit
📍 Offices: Harare Central, Bulawayo, Mutare, Gweru, Masvingo
💳 Payments: EcoCash, InnBucks, Visa/Mastercard accepted

Emergency Contact: +263 4 794 571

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
  const originalMessage = message.trim();

  // Personalization based on user context
  const userName = user?.name?.split(' ')[0] || 'there';
  const greeting = getTimeBasedGreeting();

  // Enhanced intent detection with conversation history
  const intent = detectUserIntent(lowerMessage, conversationHistory);

  // Handle follow-up questions and conversational context
  const previousIntent = detectPreviousIntentFromHistory(conversationHistory);

  // Context-aware responses with enhanced capabilities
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

    case 'replacement_process':
      return getReplacementProcessResponse();

    case 'mobile_payments':
      return getMobilePaymentResponse();

    case 'emergency_help':
      return getEmergencyHelpResponse();

    case 'greeting':
      return getGreetingResponse(userName, greeting);

    case 'troubleshooting':
      return getTroubleshootingResponse();

    case 'processing_times':
      return getProcessingTimesResponse();

    case 'biometric_appointment':
      return getBiometricAppointmentResponse();

    case 'document_formats':
      return getDocumentFormatsResponse();

    case 'age_requirements':
      return getAgeRequirementsResponse();

    case 'express_service':
      return getExpressServiceResponse();

    case 'office_hours':
      return getOfficeHoursResponse();

    case 'contact_support':
      return getContactSupportResponse();

    case 'zimbabwe_citizenship':
      return getZimbabweCitizenshipResponse();

    case 'lost_documents':
      return getLostDocumentsResponse();

    case 'follow_up':
      return getFollowUpResponse(originalMessage, previousIntent, userName);

    case 'specific_question':
      return getSpecificQuestionResponse(originalMessage, userName, greeting);

    default:
      return getIntelligentDefaultResponse(
        originalMessage,
        userName,
        greeting,
        conversationHistory
      );
  }
}

// Enhanced intelligent intent detection with conversation history
function detectUserIntent(
  message: string,
  conversationHistory: ChatMessage[] = []
): string {
  // Analyze recent conversation for context
  // Future enhancement: use conversation history for better context awareness

  // Greeting patterns (higher priority for conversation starters)
  if (
    /^(hi|hello|hey|good\s+(morning|afternoon|evening)|greetings|howdy|hiya)/i.test(
      message
    ) ||
    (conversationHistory.length === 0 && /^(hi|hello)/i.test(message))
  ) {
    return 'greeting';
  }

  // PRIORITY CHECK: Document requirements should be detected FIRST
  // Document requirements (more comprehensive patterns) - HIGHEST PRIORITY
  if (
    /(document|requirement|need|what.*do.*i.*need|paperwork|certificate|birth\s+cert|proof|id\s+photo|photos?|papers|what.*documents|documents.*need|documents.*required|required.*documents|what.*papers|papers.*need)/i.test(
      message
    )
  ) {
    return 'document_requirements';
  }

  // Follow-up questions detection (but not for document questions)
  if (
    conversationHistory.length > 0 &&
    /^(how|when|where|why|can\s+you|tell\s+me|explain|more|details)/i.test(
      message
    ) &&
    !/(document|requirement|need|paperwork|certificate)/i.test(message)
  ) {
    return 'follow_up';
  }

  // Application start intent (enhanced patterns)
  if (
    /(apply|application|start|begin|new\s+id|first[\s\-]?time|get\s+id|obtain\s+id|register)/i.test(
      message
    )
  ) {
    return 'application_start';
  }

  // Fees and payment (enhanced detection)
  if (
    /(cost|fee|price|pay|money|much|expensive|cheap|charge|amount|usd|dollar)/i.test(
      message
    )
  ) {
    return 'fees_payment';
  }

  // Appointment booking (more variations)
  if (
    /(appointment|book|schedule|visit|office.*time|when.*can|biometric|fingerprint|photo)/i.test(
      message
    )
  ) {
    return 'appointment_booking';
  }

  // Office locations (comprehensive patterns)
  if (
    /(office|location|address|where|near|closest|find.*office|branch|registry|center|centre)/i.test(
      message
    )
  ) {
    return 'office_locations';
  }

  // Status tracking (enhanced patterns)
  if (
    /(status|track|progress|check|where.*is.*my|application.*status|follow.*up|update|ready)/i.test(
      message
    )
  ) {
    return 'status_tracking';
  }

  // Digital ID (comprehensive detection)
  if (
    /(digital|download|qr|online.*id|mobile.*id|e[\-\s]?id|electronic)/i.test(
      message
    )
  ) {
    return 'digital_id';
  }

  // Renewal process (enhanced)
  if (
    /(renew|renewal|expire|expired|old.*id|extend|update.*id)/i.test(message)
  ) {
    return 'renewal_process';
  }

  // Replacement process (new intent)
  if (
    /(replace|replacement|lost|damaged|stolen|broken|new.*copy)/i.test(message)
  ) {
    return 'replacement_process';
  }

  // Mobile payments (enhanced)
  if (
    /(ecocash|innbucks|mobile.*money|mobile.*pay|zipit|telecash)/i.test(message)
  ) {
    return 'mobile_payments';
  }

  // Processing times (new intent)
  if (
    /(how.*long|processing.*time|duration|take|ready|wait|timeframe)/i.test(
      message
    )
  ) {
    return 'processing_times';
  }

  // Age requirements (new intent)
  if (/(age|old|young|minor|16|eighteen|requirement|eligible)/i.test(message)) {
    return 'age_requirements';
  }

  // Express service (new intent)
  if (/(express|urgent|fast|quick|same.*day|emergency|rush)/i.test(message)) {
    return 'express_service';
  }

  // Office hours (new intent)
  if (
    /(office.*hours|opening.*times|when.*open|working.*hours|closed|weekend)/i.test(
      message
    )
  ) {
    return 'office_hours';
  }

  // Contact support (new intent)
  if (
    /(contact|support|help.*desk|customer.*service|phone.*number|email|call)/i.test(
      message
    )
  ) {
    return 'contact_support';
  }

  // Zimbabwe citizenship (new intent)
  if (
    /(citizenship|citizen|zimbabwean|nationality|foreign|birth.*right)/i.test(
      message
    )
  ) {
    return 'zimbabwe_citizenship';
  }

  // Lost documents (new intent)
  if (
    /(lost.*document|missing.*paper|can't.*find|stolen.*cert|no.*birth)/i.test(
      message
    )
  ) {
    return 'lost_documents';
  }

  // Document preparation (new intent)
  if (/(format|size|quality|preparation|photocopy|physical)/i.test(message)) {
    return 'document_formats';
  }

  // Biometric appointment specific
  if (
    /(biometric|fingerprint|photo.*capture|collection.*appointment)/i.test(
      message
    )
  ) {
    return 'biometric_appointment';
  }

  // Emergency/urgent help (enhanced)
  if (
    /(urgent|emergency|help|problem|issue|stuck|error|complaint|escalate)/i.test(
      message
    )
  ) {
    return 'emergency_help';
  }

  // Troubleshooting (enhanced)
  if (
    /(not.*work|broken|error|fail|can't|unable|trouble|bug|glitch|freeze)/i.test(
      message
    )
  ) {
    return 'troubleshooting';
  }

  // Specific questions (catch detailed questions)
  if (message.length > 10 && /\?/.test(message)) {
    return 'specific_question';
  }

  return 'general';
}

// Helper function to detect previous intent from conversation history
function detectPreviousIntentFromHistory(
  conversationHistory: ChatMessage[]
): string | null {
  if (conversationHistory.length < 2) return null;

  const lastAssistantMessage = conversationHistory
    .filter((m) => m.role === 'assistant')
    .pop()
    ?.content.toLowerCase();

  if (!lastAssistantMessage) return null;

  // Detect what the assistant was talking about
  if (
    lastAssistantMessage.includes('document') ||
    lastAssistantMessage.includes('requirement')
  ) {
    return 'document_requirements';
  }
  if (
    lastAssistantMessage.includes('fee') ||
    lastAssistantMessage.includes('cost')
  ) {
    return 'fees_payment';
  }
  if (
    lastAssistantMessage.includes('office') ||
    lastAssistantMessage.includes('location')
  ) {
    return 'office_locations';
  }
  if (lastAssistantMessage.includes('appointment')) {
    return 'appointment_booking';
  }

  return null;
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

Perfect! Here's what you need to bring to your appointment for a **NEW ID APPLICATION** (completely FREE for citizens 16+):

🆔 **REQUIRED DOCUMENTS TO BRING:**

1️⃣ **Birth Certificate** (Original Zimbabwe-issued)
   • Must show your full name and date of birth
   • If born outside Zimbabwe: Certificate + citizenship proof
   • Lost certificate? Visit Registrar General ($2 USD replacement)

2️⃣ **Proof of Current Residence** (Recent - within 3 months)
   • ZESA/Water/Council bill OR
   • Bank statement OR  
   • Rental agreement OR
   • Employer letter with address

3️⃣ **Passport Photos** (2 copies - bring physical copies)
   • Size: 35mm x 45mm (passport size)
   • Recent (within 6 months)
   • Plain white/light background
   • Clear face, no sunglasses/hat
   • Professional appearance

4️⃣ **Additional Supporting Documents** (if applicable)
   • Parent/Guardian details (if under 18)
   • Marriage certificate (if name changed)
   • Adoption papers (if adopted)

✅ **IMPORTANT NOTES:**
• Bring original documents + photocopies to your appointment
• All documents will be verified at the registry office
• No online document submission required
• Documents must be clear, readable, and undamaged`,
    type: 'card',
    metadata: {
      cards: [
        {
          title: '📄 Birth Certificate Guide',
          description: 'How to get/replace your birth certificate',
          action: 'birth_cert_guide',
          icon: 'FileText',
        },
        {
          title: '🏠 Residence Proof Options',
          description: 'All accepted proof of residence documents',
          action: 'residence_proof_guide',
          icon: 'FileText',
        },
        {
          title: '� Photo Requirements',
          description: 'Complete photo specifications & tips',
          action: 'photo_requirements',
          icon: 'FileText',
        },
        {
          title: '� Find Registry Office',
          description: 'Locate nearest office for your visit',
          action: 'find_registry_office',
          icon: 'MapPin',
        },
      ],
      actions: [
        {
          label: '� Start Application Now',
          action: 'start_new_application',
          variant: 'default',
        },
        {
          label: '✅ Complete Checklist',
          action: 'document_checklist',
          variant: 'outline',
        },
        {
          label: '📅 Book Appointment',
          action: 'book_appointment',
          variant: 'secondary',
        },
      ],
      suggestions: [
        'Where to get birth certificate if lost',
        'Alternative residence proof options',
        'Photo booth locations',
        'Registry office locations',
        'Foreign birth certificate acceptance',
        "What if I don't have proof of residence?",
      ],
    },
  };
}

function getFeesPaymentResponse(): ChatResponse {
  return {
    message: `💰 Zimbabwe National ID Fees & Payment Options

Transparent pricing with multiple payment methods:

💸 Application Fees:
🆓 First-time ID: Completely FREE for citizens 16+ years
💵 ID Renewal: $5.00 USD
💵 Lost/Damaged Replacement: $10.00 USD
⚡ Express Service: +$10.00 USD (same-day processing)

📱 Payment Methods:`,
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
    message: `📅 Booking Your Biometric Appointment

Schedule your visit for fingerprints and photo capture:

📋 When to Book:
• After application approval notification
• Within 30 days of approval
• Choose convenient date and time

🏢 Available Locations:
• Harare Central Registry
• Bulawayo Main Office
• Mutare Registry Office
• Gweru Branch Office
• Masvingo Registry

⏰ Office Hours: Monday-Friday, 8:00 AM - 4:30 PM`,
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
    message: `📍 Zimbabwe Registry Office Locations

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
    message: `📊 Track Your Application Status

${userName}, here's how to monitor your ID application progress:

📱 Real-time Tracking:
✅ Submitted → 🔍 Under Review → ✅ Approved → 📸 Biometric Pending → ⚙️ Processing → 📋 Ready → 🎉 Completed`,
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
    message: `📱 Your Digital Zimbabwe National ID

Revolutionary digital ID technology for the modern citizen:

🌟 Features:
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
    message: `🔄 ID Renewal Made Simple

Renew your Zimbabwe National ID quickly and easily:

⏰ When to Renew:
• 6 months before expiry (recommended)
• When your ID is damaged or worn
• After name changes (marriage, etc.)

💵 Renewal Fee: $5.00 USD

⚡ Express Option: +$10.00 USD (same-day service)`,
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
    message: `📱 Mobile Money Payments - EcoCash & InnBucks

Pay securely with your mobile wallet:

💚 EcoCash Payment Process:
1️⃣ Select EcoCash at checkout
2️⃣ Enter your EcoCash number
3️⃣ Approve USSD prompt on your phone
4️⃣ Enter EcoCash PIN to confirm
5️⃣ Instant payment confirmation

💙 InnBucks Payment Process:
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
    message: `🚨 Emergency eID Support

I'm here to help resolve your urgent issue immediately:

📞 Immediate Contact:
• Hotline: +263 4 794 571
• WhatsApp: +263 77 123 4567  
• Email: support@eid.gov.zw

🕒 Emergency Hours:
Monday-Friday: 8:00 AM - 5:00 PM
Saturday: 8:00 AM - 1:00 PM

🚨 Common Urgent Issues:`,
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

🚀 What can I help you with today?`,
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
    message: `🔧 Technical Troubleshooting Support

Let me help resolve your technical issue quickly:

🔍 Common Issues & Solutions:

📱 Portal Access Issues:
• Clear browser cache and cookies
• Try incognito/private browsing mode
• Check internet connection
• Update your browser

� Document Preparation:
• Ensure documents are clear and readable
• Make photocopies of all originals
• Organize documents before visit
• Check document validity dates

💳 Payment Failures:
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

// Additional response functions for enhanced capabilities

function getReplacementProcessResponse(): ChatResponse {
  return {
    message: `🔃 **Lost/Damaged ID Replacement Process**

I'll guide you through replacing your lost, stolen, or damaged National ID:

**📋 Requirements for ID Replacement:**
• Police report (for lost/stolen ID)
• Sworn affidavit declaring loss/damage
• 2 passport-size photos (recent, color)
• Proof of residence (utility bill, lease, etc.)
• Copy of birth certificate (if available)

**💰 Replacement Fee:** $10.00 USD
**⚡ Express Option:** +$10.00 USD (same-day processing)
**⏱️ Processing Time:** 10-14 working days (standard)`,
    type: 'card',
    metadata: {
      cards: [
        {
          title: '📄 Police Report Guide',
          description: 'How to obtain a police report for lost ID',
          action: 'police_report_guide',
          icon: 'FileText',
        },
        {
          title: '📝 Affidavit Template',
          description: 'Download sworn affidavit template',
          action: 'affidavit_template',
          icon: 'FileText',
        },
        {
          title: '🚀 Start Replacement',
          description: 'Begin your ID replacement application',
          action: 'start_replacement',
          icon: 'AlertCircle',
        },
      ],
      suggestions: [
        'Where to get police report',
        'Affidavit requirements',
        'Express replacement service',
        'Required photo specifications',
      ],
    },
  };
}

function getProcessingTimesResponse(): ChatResponse {
  return {
    message: `⏱️ **ID Processing Times & Status Updates**

Here's how long each service typically takes:

**🆔 First-time Application:**
• Standard: 14-21 working days
• Express: 5-7 working days (+$10 USD)

**🔄 ID Renewal:**
• Standard: 7-14 working days
• Express: 1-3 working days (+$10 USD)

**🔃 ID Replacement:**
• Standard: 10-14 working days  
• Express: 3-5 working days (+$10 USD)

**📊 Processing Stages:**
✅ Submitted → 🔍 Document Review (2-3 days) → ✅ Approved → 📸 Biometric Appointment → ⚙️ Production (5-10 days) → 📋 Ready for Collection`,
    type: 'action',
    metadata: {
      actions: [
        {
          label: '⚡ Get Express Service',
          action: 'express_service',
          variant: 'default',
        },
        {
          label: '📊 Check My Status',
          action: 'check_status',
          variant: 'outline',
        },
        {
          label: '📧 Status Notifications',
          action: 'status_notifications',
          variant: 'secondary',
        },
      ],
      suggestions: [
        'Why is my application delayed?',
        'Express service availability',
        'Weekend processing',
        'Holiday delays',
      ],
    },
  };
}

function getBiometricAppointmentResponse(): ChatResponse {
  return {
    message: `📸 **Biometric Data Collection Appointment**

Your biometric appointment is crucial for ID production:

**📋 What Happens During Your Appointment:**
• Digital fingerprint capture (all 10 fingers)
• High-quality facial photograph
• Digital signature capture
• Identity verification process

**📦 What to Bring:**
• Appointment confirmation
• Original application documents
• Valid identification (current ID if renewal)
• Payment receipt

**⏰ Appointment Duration:** 15-30 minutes
**📅 Rescheduling:** Up to 2 times without penalty
**🚫 No-Show Policy:** Application may be cancelled`,
    type: 'card',
    metadata: {
      cards: [
        {
          title: '📅 Book Appointment',
          description: 'Schedule your biometric collection',
          action: 'book_biometric',
          icon: 'Clock',
        },
        {
          title: '🔄 Reschedule Appointment',
          description: 'Change your appointment date/time',
          action: 'reschedule_biometric',
          icon: 'Clock',
        },
        {
          title: '📍 Appointment Location',
          description: 'Find your biometric center',
          action: 'biometric_locations',
          icon: 'MapPin',
        },
      ],
      suggestions: [
        'Prepare for biometric appointment',
        'What if I miss my appointment?',
        'Appointment confirmation',
        'Biometric quality requirements',
      ],
    },
  };
}

function getDocumentFormatsResponse(): ChatResponse {
  return {
    message: `📄 **Document Preparation Guidelines**

Ensure your documents are properly prepared for your registry office visit:

**� Physical Document Requirements:**
• Original documents must be clear and undamaged
• Bring photocopies of all original documents
• All text must be readable and legible
• No tears, stains, or alterations allowed

**📸 Photo Guidelines:**
• Passport-size: 35mm x 45mm
• Plain white/light background
• Face clearly visible, no sunglasses
• Recent photo (within 6 months)
• Professional appearance
• Bring 2 physical copies

**💡 Preparation Tips:**
• Make photocopies at home or nearby shop
• Ensure all documents are current and valid
• Organize documents in a folder for easy access`,
    type: 'action',
    metadata: {
      actions: [
        {
          label: '� Photocopy Services',
          action: 'photocopy_locations',
          variant: 'default',
        },
        {
          label: '� Photo Booth Locations',
          action: 'photo_booth_locations',
          variant: 'outline',
        },
        {
          label: '📋 Document Checklist',
          action: 'document_checklist',
          variant: 'secondary',
        },
      ],
      suggestions: [
        'Where to take passport photos',
        'Photocopy services near me',
        'Document organization tips',
        'What if document is damaged',
      ],
    },
  };
}

function getAgeRequirementsResponse(): ChatResponse {
  return {
    message: `👶 **Age Requirements for Zimbabwe National ID**

Different rules apply based on your age:

**🆔 Eligibility by Age:**

**16+ Years:** ✅ Fully eligible for National ID
• Free first-time application
• Independent application (no guardian required)
• Full adult ID with voting rights

**Under 16 Years:** ❌ Not eligible yet
• Birth certificate serves as primary ID
• Must wait until 16th birthday
• No exceptions or early applications

**📅 Application Timing:**
• Apply as soon as you turn 16
• Bring birth certificate as proof of age
• Parent/guardian signature required if under 18

**🎂 Special Considerations:**
• Birth date verification is mandatory
• Late applications (after 18) may require additional documentation`,
    type: 'card',
    metadata: {
      cards: [
        {
          title: '🎉 Just Turned 16?',
          description: 'Start your first ID application',
          action: 'first_time_16',
          icon: 'FileText',
        },
        {
          title: '📅 Birthday Coming Up?',
          description: 'Prepare for your application',
          action: 'prepare_application',
          icon: 'Clock',
        },
        {
          title: '👨‍👩‍👧‍👦 Parent/Guardian Info',
          description: 'Requirements for minors',
          action: 'guardian_requirements',
          icon: 'User',
        },
      ],
      suggestions: [
        'Documents needed at 16',
        'Guardian consent requirements',
        'Birth certificate issues',
        'Late application process',
      ],
    },
  };
}

function getExpressServiceResponse(): ChatResponse {
  return {
    message: `⚡ **Express ID Processing Service**

Get your National ID faster with our premium express service:

**🚀 Express Benefits:**
• Priority processing queue
• Dedicated express lanes
• Faster biometric appointments
• Premium customer support
• SMS/email priority notifications

**⏱️ Express Processing Times:**
• First-time Application: 5-7 days (vs 14-21 standard)
• Renewal: 1-3 days (vs 7-14 standard)
• Replacement: 3-5 days (vs 10-14 standard)

**💰 Express Fee:** +$10.00 USD (additional to standard fees)
**📍 Available at:** All major registry offices
**📞 Express Hotline:** +263 4 794 571 (Ext. 2)`,
    type: 'card',
    metadata: {
      cards: [
        {
          title: '⚡ Upgrade to Express',
          description: 'Add express service to existing application',
          action: 'upgrade_express',
          icon: 'Clock',
        },
        {
          title: '🆕 New Express Application',
          description: 'Start new application with express service',
          action: 'new_express',
          icon: 'FileText',
        },
        {
          title: '📊 Express Status Tracking',
          description: 'Monitor your express application',
          action: 'track_express',
          icon: 'CheckCircle2',
        },
      ],
      suggestions: [
        'Express availability check',
        'Payment for express service',
        'Express appointment booking',
        'Express service guarantee',
      ],
    },
  };
}

function getOfficeHoursResponse(): ChatResponse {
  return {
    message: `🕒 **Registry Office Hours & Availability**

Plan your visit with our comprehensive office hours:

**📅 Regular Operating Hours:**
**Monday - Friday:** 8:00 AM - 4:30 PM
**Saturday:** 8:00 AM - 1:00 PM (selected offices only)
**Sunday:** Closed

**🏢 Office-Specific Hours:**
• **Harare Central:** Mon-Fri 7:30 AM - 5:00 PM, Sat 8:00 AM - 2:00 PM
• **Bulawayo Main:** Mon-Fri 8:00 AM - 4:30 PM, Sat 8:00 AM - 1:00 PM
• **Mutare Registry:** Mon-Fri 8:00 AM - 4:00 PM
• **Gweru Branch:** Mon-Fri 8:30 AM - 4:30 PM
• **Masvingo:** Mon-Fri 8:00 AM - 4:00 PM

**🎄 Public Holidays:** All offices closed
**⚠️ Last Service:** 30 minutes before closing time`,
    type: 'action',
    metadata: {
      actions: [
        {
          label: '📍 Find Nearest Office',
          action: 'find_office',
          variant: 'default',
        },
        {
          label: '📅 Check Holiday Schedule',
          action: 'holiday_schedule',
          variant: 'outline',
        },
        {
          label: '📞 Call Office',
          action: 'office_contact',
          variant: 'secondary',
        },
      ],
      suggestions: [
        'Best time to visit',
        'Avoid long queues',
        'Saturday services',
        'Emergency services',
      ],
    },
  };
}

function getContactSupportResponse(): ChatResponse {
  return {
    message: `📞 **Contact Zimbabwe eID Support**

Multiple ways to get help when you need it:

**🔥 Emergency/Urgent Issues:**
• **Hotline:** +263 4 794 571 (24/7)
• **WhatsApp:** +263 77 123 4567
• **SMS:** Text "HELP" to 31444

**📧 General Support:**
• **Email:** support@eid.gov.zw
• **Online Form:** Submit via portal
• **Live Chat:** Available Mon-Fri 8 AM-5 PM

**🏢 In-Person Support:**
• Visit any registry office during business hours
• Bring your ID/application reference number
• No appointment needed for general inquiries

**⚡ Response Times:**
• Urgent issues: Within 2 hours
• General inquiries: Within 24 hours
• Complex cases: 2-3 business days`,
    type: 'card',
    metadata: {
      cards: [
        {
          title: '📞 Call Support Now',
          description: 'Speak to a live agent immediately',
          action: 'call_support',
          icon: 'Phone',
        },
        {
          title: '📧 Email Support',
          description: 'Send detailed inquiry via email',
          action: 'email_support',
          icon: 'Mail',
        },
        {
          title: '💬 Live Chat',
          description: 'Chat with support representative',
          action: 'live_chat',
          icon: 'MessageCircle',
        },
      ],
      suggestions: [
        'Human agent please',
        'Escalate my issue',
        'Complaint procedure',
        'Feedback submission',
      ],
    },
  };
}

function getZimbabweCitizenshipResponse(): ChatResponse {
  return {
    message: `🇿🇼 **Zimbabwe Citizenship Requirements**

Understanding citizenship eligibility for National ID:

**✅ Automatic Citizenship (Birth Right):**
• Born in Zimbabwe to Zimbabwean parents
• Born in Zimbabwe before April 18, 1980
• Born outside Zimbabwe to Zimbabwean citizen parent

**📋 Naturalization Citizenship:**
• Lived in Zimbabwe continuously for 5+ years
• Good character and knowledge of local language
• Intend to remain permanently in Zimbabwe
• Application through Ministry of Home Affairs

**📄 Required Proof for ID Application:**
• Birth certificate (Zimbabwe-issued)
• Citizenship certificate (if naturalized)
• Parents' citizenship documents
• Affidavit of citizenship (special cases)

**🚫 Non-Citizens:**
• Must apply for residence permits
• Not eligible for Zimbabwe National ID
• Alternative: Certificate of residence`,
    type: 'action',
    metadata: {
      actions: [
        {
          label: '🇿🇼 Citizenship Application',
          action: 'citizenship_application',
          variant: 'default',
        },
        {
          label: '📄 Document Verification',
          action: 'verify_citizenship',
          variant: 'outline',
        },
        {
          label: '🏛️ Ministry Contact',
          action: 'ministry_contact',
          variant: 'secondary',
        },
      ],
      suggestions: [
        'Dual citizenship rules',
        'Citizenship by descent',
        'Naturalization process',
        'Citizenship certificate',
      ],
    },
  };
}

function getLostDocumentsResponse(): ChatResponse {
  return {
    message: `📋 **Help with Lost/Missing Documents**

Don't worry! Here's how to obtain missing documents for your ID application:

**🆔 Lost Birth Certificate:**
• Visit Registrar General's Office
• Bring affidavit from parent/guardian
• School leaving certificate (if available)
• Fee: $2.00 USD for certified copy

**🏠 Lost Proof of Residence:**
• Utility bill (ZESA, water, council)
• Bank statement (recent)
• Employer letter with address
• Rental agreement/lease document
• Affidavit from landlord/neighbor

**📸 Lost Previous ID (for renewal):**
• Police report for lost ID
• Sworn affidavit declaring loss
• Witnesses' statements (if required)
• Convert to replacement process

**⚠️ Emergency Procedures:**
• Temporary ID certificates available
• Expedited document replacement
• Alternative document acceptance`,
    type: 'card',
    metadata: {
      cards: [
        {
          title: '📄 Birth Certificate Replacement',
          description: 'Get new copy of birth certificate',
          action: 'birth_cert_replacement',
          icon: 'FileText',
        },
        {
          title: '🏠 Alternative Residence Proof',
          description: 'Options for proof of residence',
          action: 'residence_alternatives',
          icon: 'FileText',
        },
        {
          title: '🚨 Emergency Documents',
          description: 'Urgent document procedures',
          action: 'emergency_documents',
          icon: 'AlertCircle',
        },
      ],
      suggestions: [
        'Registrar General office locations',
        'Document replacement costs',
        'Affidavit templates',
        'Alternative document acceptance',
      ],
    },
  };
}

function getFollowUpResponse(
  message: string,
  previousIntent: string | null,
  userName: string
): ChatResponse {
  // Handle follow-up questions based on previous context
  if (previousIntent === 'document_requirements') {
    return {
      message: `I can provide more details about documents, ${userName}! 

Based on your question "${message}", here's additional information:

For **birth certificates**: Must be original Zimbabwe-issued certificate. If you have a foreign birth certificate, you'll need additional citizenship documentation.

For **proof of residence**: Recent documents (within 3 months) showing your current address. Options include utility bills, bank statements, or rental agreements.

For **passport photos**: 35mm x 45mm, recent (within 6 months), plain background, clear face visibility.`,
      type: 'quick_reply',
      metadata: {
        suggestions: [
          'Where to get birth certificate',
          'Photo specifications',
          'Document alternatives',
          'Foreign documents acceptance',
        ],
      },
    };
  }

  if (previousIntent === 'fees_payment') {
    return {
      message: `Let me clarify payment details, ${userName}!

Regarding "${message}":

All payments are in USD and can be made through:
• EcoCash (instant confirmation)
• InnBucks (instant confirmation)
• Bank cards (Visa/Mastercard)
• Cash (at registry offices only)

Payment is required before biometric appointment booking.`,
      type: 'action',
      metadata: {
        actions: [
          {
            label: 'EcoCash Payment Guide',
            action: 'ecocash_guide',
            variant: 'default',
          },
          {
            label: 'InnBucks Payment Guide',
            action: 'innbucks_guide',
            variant: 'outline',
          },
        ],
        suggestions: [
          'Payment failed, what now?',
          'Refund policy',
          'Payment confirmation',
          'Cash payment locations',
        ],
      },
    };
  }

  return getIntelligentDefaultResponse(
    message,
    userName,
    getTimeBasedGreeting(),
    []
  );
}

function getSpecificQuestionResponse(
  message: string,
  userName: string,
  greeting: string
): ChatResponse {
  // Analyze the specific question and provide targeted response
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('how long') || lowerMessage.includes('when will')) {
    return {
      message: `${userName}, regarding processing times:

Standard processing is 14-21 days for first-time applications, but this can vary based on:
• Document verification complexity
• Current application volume
• Office location
• Season (slower during holidays)

You can upgrade to express service (+$10 USD) for 5-7 day processing.`,
      type: 'action',
      metadata: {
        actions: [
          {
            label: 'Check Application Status',
            action: 'check_status',
            variant: 'default',
          },
          {
            label: 'Express Service Info',
            action: 'express_service',
            variant: 'outline',
          },
        ],
        suggestions: [
          'Track my application',
          'Express service details',
          'Processing delays',
          'Status notifications',
        ],
      },
    };
  }

  if (lowerMessage.includes('what if') || lowerMessage.includes('suppose')) {
    return {
      message: `${userName}, let me address your concern: "${message}"

For hypothetical situations or "what if" scenarios, here are general guidelines:
• Always contact support for specific cases
• Emergency procedures exist for urgent situations  
• Most issues have documented solutions
• Exceptions can be made with proper justification

What specific situation are you concerned about?`,
      type: 'quick_reply',
      metadata: {
        suggestions: [
          'Emergency procedures',
          'Special circumstances',
          'Contact support',
          'Exception requests',
        ],
      },
    };
  }

  return getIntelligentDefaultResponse(message, userName, greeting, []);
}

function getIntelligentDefaultResponse(
  message: string,
  userName: string,
  greeting: string,
  _conversationHistory: ChatMessage[]
): ChatResponse {
  // Analyze the message for keywords and provide intelligent default response
  const lowerMessage = message.toLowerCase();

  // Check for common keywords and provide relevant suggestions
  let relevantSuggestions: string[] = [];
  let responseContext = '';

  if (lowerMessage.includes('document') || lowerMessage.includes('paper')) {
    relevantSuggestions = [
      '📋 Required documents',
      '📄 Document formats',
      '📸 Photo requirements',
      '🏠 Proof of residence',
    ];
    responseContext = 'document-related questions';
  } else if (lowerMessage.includes('time') || lowerMessage.includes('long')) {
    relevantSuggestions = [
      '⏱️ Processing times',
      '⚡ Express service',
      '📊 Check status',
      '📅 Appointment booking',
    ];
    responseContext = 'timing and duration questions';
  } else if (
    lowerMessage.includes('cost') ||
    lowerMessage.includes('pay') ||
    lowerMessage.includes('money')
  ) {
    relevantSuggestions = [
      '💰 Check fees',
      '📱 Mobile payments',
      '💳 Payment methods',
      '🔒 Payment security',
    ];
    responseContext = 'payment and cost inquiries';
  } else if (
    lowerMessage.includes('office') ||
    lowerMessage.includes('location') ||
    lowerMessage.includes('where')
  ) {
    relevantSuggestions = [
      '📍 Find offices',
      '🕒 Office hours',
      '📞 Contact numbers',
      '🚗 Directions',
    ];
    responseContext = 'location and office information';
  } else {
    relevantSuggestions = [
      '🆔 Apply for new ID',
      '🔄 Renew ID',
      '📋 Check requirements',
      '💰 View fees',
      '📍 Find offices',
      '📊 Track application',
    ];
    responseContext = 'general eID services';
  }

  return {
    message: `${greeting} ${userName}! 👋 

I understand you're asking about "${message}". While I may not have caught the exact context, I'm here to help with all ${responseContext}.

🧠 **I'm your intelligent eID assistant, specializing in:**
• 🆔 National ID applications and renewals
• 📋 Document requirements and specifications  
• 💰 Fees, payments, and mobile money options
• 📅 Appointment booking and scheduling
• 📍 Office locations and contact information
• 📊 Application tracking and status updates
• 📱 Digital ID services and downloads
• 🔧 Technical support and troubleshooting

💡 **Pro Tips:**
• Ask specific questions for detailed answers
• I remember our conversation context
• Available 24/7 for instant assistance
• Use the suggestions below for quick help

What specific information about Zimbabwe eID services can I help you with?`,
    type: 'quick_reply',
    metadata: {
      suggestions: relevantSuggestions,
    },
  };
}
