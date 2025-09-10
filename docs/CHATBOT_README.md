# AI Chatbot-Based eID Application System

## Overview

The Zimbabwe National eID Portal now includes a comprehensive AI-powered chatbot that guides citizens through the national ID application process. The chatbot supports first-time applications, renewals, and replacements with integrated payment processing, document verification, and email notifications.

## Features

### 🤖 AI Assistant Capabilities

- **Interactive Conversation Flow**: Natural language processing for user queries
- **FAQ Support**: Instant answers about requirements, fees, processing times, and office locations
- **Application Guidance**: Step-by-step assistance for all application types
- **Smart Validation**: Real-time input validation and error handling

### 📋 Application Types Supported

1. **First-time Application** (FREE)
   - Birth certificate required
   - Proof of residence required
   - Passport photo required
   - Processing: 14-21 working days

2. **Renewal** ($2 USD)
   - Previous/expired ID required
   - Passport photo required
   - Processing: 7-14 working days

3. **Replacement** ($5 USD)
   - Police report required
   - Passport photo required
   - Proof of residence required
   - Processing: 10-14 working days

### 🔐 Security & Authentication

- **Login Enforcement**: Users must authenticate before final submission
- **Session Management**: Secure chatbot sessions with data persistence
- **Data Validation**: Input sanitization and validation at all levels

### 💳 Payment Integration

- **Multiple Payment Methods**:
  - Bank cards (Visa, Mastercard)
  - EcoCash mobile money
  - Innbucks digital wallet
- **Secure Processing**: Mock payment processors (ready for production APIs)
- **Payment Tracking**: Reference numbers and status tracking

### 📄 Document Processing

- **OCR Integration**: Automated document text extraction
- **Document Verification**: AI-powered validation of uploaded documents
- **File Management**: Secure document storage and retrieval
- **Supported Formats**: JPEG, PNG, PDF (max 5MB)

### 📧 Email Notifications

- **Confirmation Emails**: Instant application submission confirmations
- **Status Updates**: Email notifications for application progress
- **Admin Alerts**: Automatic notifications to admin staff
- **Professional Templates**: Branded email templates with application details

## Technical Architecture

### Components

- `components/chatbot.tsx` - Main chatbot interface component
- `app/chatbot/page.tsx` - Dedicated chatbot page
- `lib/chatbot-types.ts` - TypeScript interfaces and types

### API Endpoints

- `POST /api/chatbot/session` - Create/manage chatbot sessions
- `POST /api/chatbot/upload` - Document upload with OCR processing
- `POST /api/chatbot/payment` - Payment processing
- `POST /api/chatbot/submit` - Final application submission

### Database Schema

- `chatbot_sessions` - Session data and conversation history
- `chatbot_documents` - Uploaded documents with OCR data
- `chatbot_payments` - Payment records and references

## Setup Instructions

### 1. Install Dependencies

```bash
npm install resend
```

### 2. Environment Variables

Add to your `.env.local`:

```env
RESEND_API_KEY=your_resend_api_key_here
DATABASE_URL=your_postgresql_connection_string
```

### 3. Database Setup

Run the SQL schema:

```bash
psql -d your_database -f lib/database-schema.sql
```

### 4. File Upload Directory

Create uploads directory:

```bash
mkdir -p uploads/documents
```

### 5. Start Development Server

```bash
npm run dev
```

## Usage

### For Citizens

1. Visit `/chatbot` page
2. Start conversation with the AI assistant
3. Choose application type (first-time, renewal, replacement)
4. Follow guided data collection process
5. Upload required documents
6. Complete payment (if applicable)
7. Review and submit application
8. Receive confirmation email with tracking reference

### For Administrators

- Applications submitted via chatbot appear in admin dashboard
- Source is marked as "chatbot" for tracking
- OCR verification status is displayed
- Payment references are included

## Integration Points

### With Existing Portal

- Seamless integration with current user authentication
- Applications flow into existing admin dashboard
- Uses same database schema with extensions
- Maintains existing analytics and reporting

### External Services

- **Resend**: Email delivery service
- **OCR Service**: Document text extraction (mock implementation)
- **Payment Gateways**: EcoCash, Innbucks, Stripe (mock implementations)

## Development Notes

### Mock Services

The current implementation includes mock services for:

- OCR processing (returns sample extracted data)
- Payment processing (simulates successful payments)
- These should be replaced with actual service integrations in production

### Security Considerations

- File upload validation (type, size limits)
- SQL injection prevention with parameterized queries
- Session-based authentication
- Input sanitization and validation

### Performance Optimizations

- Database indexing for chatbot tables
- Efficient file storage and retrieval
- Optimized conversation state management

## Future Enhancements

### Planned Features

- Multi-language support (Shona, Ndebele, English)
- Voice interaction capabilities
- Advanced OCR with field extraction
- Real-time application status tracking
- Integration with biometric capture systems

### API Integrations

- Real OCR service (Google Vision, AWS Textract)
- Production payment gateways
- SMS notification service
- Government database integrations

## Support

For technical support or questions about the chatbot implementation:

- Email: support@eidportal.gov.zw
- Documentation: This README file
- Code comments: Inline documentation in source files

## License

This chatbot system is part of the Zimbabwe National eID Portal and follows the same licensing terms as the main application.
