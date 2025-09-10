# Enhanced Zimbabwe eID Portal System Features

## Overview

The Zimbabwe eID Portal has been enhanced with advanced QR code functionality and secure OTP authentication for staff members. These features provide secure, time-sensitive digital ID verification and robust staff authentication.

## 🆔 QR Code Digital ID Access

### Features

1. **Time-Sensitive QR Codes**
   - QR codes expire after 5 minutes for security
   - Each QR code can only be used once
   - Real-time validation against database

2. **Citizen QR Code Generation**
   - Citizens can generate QR codes from their digital ID dashboard
   - QR codes contain encrypted user data and digital signatures
   - Automatic expiration and session management

3. **Staff QR Code Generation**
   - Staff can generate QR codes for citizens after ID collection
   - All QR code generation is logged for audit purposes
   - Secure API endpoints with proper authentication

### Technical Implementation

#### QR Code Generation API

```typescript
POST / api / qr - code / generate;
```

- Generates time-sensitive QR codes for citizens
- Stores session data in database
- Returns QR code as data URL

#### QR Code Verification API

```typescript
POST / api / qr - code / verify;
```

- Validates QR code data and expiration
- Returns verified digital ID information
- Marks QR code as used to prevent reuse

#### Staff QR Code Generation API

```typescript
POST / api / staff / generate - qr;
```

- Allows staff to generate QR codes for citizens
- Requires staff authentication
- Logs all generation activities

### Usage Scenarios

1. **Banking Transactions**
   - Citizen presents QR code to bank teller
   - Bank scans code to verify identity instantly
   - No need for physical ID card

2. **Government Services**
   - Service centers can verify citizen identity
   - Real-time validation against government database
   - Secure and tamper-proof verification

3. **Police Checks**
   - Law enforcement can quickly verify identity
   - Access to official government records
   - Time-stamped verification logs

## 🔐 Secure OTP Authentication for Staff

### Features

1. **Two-Factor Authentication**
   - Username/password + email OTP
   - 6-digit OTP codes with 10-minute expiration
   - Account lockout after 5 failed attempts

2. **Enhanced Security**
   - Failed login attempt tracking
   - Temporary account lockout (30 minutes)
   - Comprehensive audit logging

3. **Email Integration**
   - Automated OTP delivery via email
   - Professional email templates
   - Delivery confirmation and error handling

### Technical Implementation

#### Staff Login API

```typescript
POST / api / auth / staff / login;
```

- Validates staff credentials
- Generates and sends OTP via email
- Tracks failed login attempts
- Implements account lockout

#### OTP Verification API

```typescript
POST / api / auth / staff / verify - otp;
```

- Validates OTP codes
- Manages session tokens
- Logs successful authentications

### Security Measures

1. **Account Protection**
   - Progressive lockout after failed attempts
   - Automatic unlock after timeout
   - IP address logging (future enhancement)

2. **Session Management**
   - Secure token generation
   - Automatic session expiration
   - Single-use OTP codes

3. **Audit Trail**
   - All login attempts logged
   - Failed attempt tracking
   - Staff activity monitoring

## 📱 QR Code Scanner Component

### Features

1. **Real-time Camera Scanning**
   - Browser-based camera access
   - Automatic QR code detection
   - Visual scanning indicators

2. **Verification Display**
   - Instant ID information display
   - Verification status indicators
   - Print and save functionality

3. **Error Handling**
   - Camera access error handling
   - Network error recovery
   - User-friendly error messages

### Usage

1. **Staff Access**
   - Navigate to `/staff/qr-scanner`
   - Allow camera access when prompted
   - Point camera at citizen's QR code
   - View verified ID information

2. **Security Features**
   - One-time use QR codes
   - Time expiration enforcement
   - Audit logging of all scans

## 🗄️ Database Schema

### New Tables

1. **qr_code_sessions**
   - Stores active QR code sessions
   - Tracks expiration and usage
   - Links to user and digital ID

2. **otp_sessions**
   - Manages OTP authentication sessions
   - Tracks expiration and usage
   - Links to staff users

3. **login_logs**
   - Comprehensive authentication audit trail
   - Tracks all login attempts
   - Stores IP and user agent information

4. **qr_code_logs**
   - QR code generation audit trail
   - Tracks staff-generated QR codes
   - Links to users and staff members

### Enhanced User Table

- `failed_login_attempts`: Tracks failed login attempts
- `account_locked_until`: Implements account lockout
- `last_login_at`: Tracks last successful login

## 🔧 Installation and Setup

### Prerequisites

1. **Dependencies**

   ```bash
   npm install qrcode @types/qrcode
   ```

2. **Database Setup**

   ```bash
   # Run the enhanced features schema
   psql -d your_database -f scripts/enhanced-features.sql
   ```

3. **Environment Variables**
   ```env
   # Email configuration for OTP delivery
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-app-password
   EMAIL_FROM=noreply@zimeid.gov.zw
   ```

### Configuration

1. **Email Service**
   - Configure SMTP settings for OTP delivery
   - Test email functionality
   - Set up email templates

2. **Security Settings**
   - Configure session timeouts
   - Set OTP expiration times
   - Adjust lockout thresholds

3. **QR Code Settings**
   - Configure QR code expiration (default: 5 minutes)
   - Set QR code size and quality
   - Customize QR code colors

## 🚀 Usage Workflows

### Citizen Workflow

1. **Access Digital ID**
   - Login to citizen dashboard
   - Navigate to Digital ID section
   - Click "Generate QR Code"

2. **Use QR Code**
   - Present QR code to service provider
   - QR code expires after 5 minutes
   - Generate new code as needed

### Staff Workflow

1. **Authentication**
   - Enter email and password
   - Receive OTP via email
   - Enter OTP to complete login

2. **QR Code Generation**
   - Access staff dashboard
   - Generate QR codes for citizens
   - All activities are logged

3. **ID Verification**
   - Use QR scanner to verify citizen IDs
   - View real-time verification results
   - Print or save verification records

## 🔒 Security Considerations

### QR Code Security

1. **Time Sensitivity**
   - 5-minute expiration prevents long-term misuse
   - Single-use prevents replay attacks
   - Real-time validation against database

2. **Data Encryption**
   - QR codes contain encrypted user data
   - Digital signatures prevent tampering
   - Secure session management

### OTP Security

1. **Code Generation**
   - Cryptographically secure random generation
   - 6-digit codes provide sufficient entropy
   - Time-based expiration

2. **Account Protection**
   - Progressive lockout prevents brute force
   - Email-based delivery ensures account ownership
   - Comprehensive audit logging

## 📊 Monitoring and Analytics

### Audit Logs

1. **Authentication Logs**
   - All login attempts recorded
   - Failed attempt patterns
   - Staff activity monitoring

2. **QR Code Logs**
   - Generation and usage tracking
   - Verification success rates
   - Usage pattern analysis

### Performance Metrics

1. **Response Times**
   - QR code generation speed
   - Verification response time
   - OTP delivery latency

2. **Success Rates**
   - Authentication success rates
   - QR code verification success
   - Email delivery success

## 🛠️ Maintenance

### Regular Tasks

1. **Database Cleanup**
   - Remove expired QR code sessions
   - Clean up used OTP sessions
   - Archive old audit logs

2. **Security Monitoring**
   - Review failed login attempts
   - Monitor QR code usage patterns
   - Check for suspicious activity

3. **System Updates**
   - Update dependencies regularly
   - Monitor security advisories
   - Test new features thoroughly

## 🔮 Future Enhancements

### Planned Features

1. **Mobile App Integration**
   - Native mobile QR code generation
   - Offline verification capabilities
   - Push notifications for OTP

2. **Advanced Security**
   - Biometric authentication
   - Hardware security modules
   - Advanced threat detection

3. **Analytics Dashboard**
   - Real-time usage statistics
   - Security incident monitoring
   - Performance optimization insights

## 📞 Support

For technical support or questions about the enhanced features:

1. **Documentation**
   - Review this document thoroughly
   - Check API documentation
   - Consult database schema

2. **Troubleshooting**
   - Check server logs for errors
   - Verify email configuration
   - Test database connectivity

3. **Contact**
   - Technical team: tech@zimeid.gov.zw
   - Security team: security@zimeid.gov.zw
   - General support: support@zimeid.gov.zw

---

**Version:** 1.0.0  
**Last Updated:** December 2024  
**Author:** Zimbabwe eID Development Team
