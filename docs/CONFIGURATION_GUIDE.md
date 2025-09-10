# Zimbabwe eID Portal Configuration Guide

## Environment Variables Setup

Create a `.env.local` file in the root directory with the following variables:

```env
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/zeid_portal

# JWT and Session Secrets (CHANGE THESE IN PRODUCTION!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
SESSION_SECRET=your-super-secret-session-key-change-this-in-production

# Email Configuration for OTP and Notifications
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@zimeid.gov.zw

# Application Configuration
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Security Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret-key
```

## Email Configuration

### Gmail Setup (Recommended for Development)

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
3. Use the generated password in `EMAIL_PASSWORD`

### Production Email Setup

For production, consider using:

- **SendGrid**: Professional email service
- **AWS SES**: Scalable email service
- **Mailgun**: Developer-friendly email API

## Database Setup

### 1. Install PostgreSQL

```bash
# Ubuntu/Debian
sudo apt-get install postgresql postgresql-contrib

# macOS
brew install postgresql

# Windows
# Download from https://www.postgresql.org/download/windows/
```

### 2. Create Database

```bash
# Connect to PostgreSQL
sudo -u postgres psql

# Create database and user
CREATE DATABASE zeid_portal;
CREATE USER zeid_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE zeid_portal TO zeid_user;
\q
```

### 3. Run Database Scripts

```bash
# Initialize database schema
psql -d zeid_portal -f scripts/init-database.sql

# Add enhanced features tables
psql -d zeid_portal -f scripts/enhanced-features.sql
```

## Security Configuration

### 1. Generate Secure Secrets

```bash
# Generate JWT secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Generate session secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. Production Security Checklist

- [ ] Change all default secrets
- [ ] Use HTTPS in production
- [ ] Set up proper CORS configuration
- [ ] Configure rate limiting
- [ ] Set up monitoring and logging
- [ ] Regular security updates

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Set up Environment Variables

Copy the environment variables above to `.env.local`

### 3. Initialize Database

```bash
# Run database initialization
psql -d zeid_portal -f scripts/init-database.sql
psql -d zeid_portal -f scripts/enhanced-features.sql
```

### 4. Test Configuration

```bash
# Run comprehensive system check
node scripts/system-check.js

# Run enhanced features test
node scripts/test-enhanced-features.js
```

### 5. Start Development Server

```bash
npm run dev
```

## Testing the System

### 1. Health Check

Visit: `http://localhost:3000/api/health`

Expected response:

```json
{
  "status": "healthy",
  "timestamp": "2024-12-19T10:30:00.000Z",
  "checks": {
    "database": true,
    "email": true,
    "environment": true,
    "dependencies": true
  },
  "errors": []
}
```

### 2. Test Email Configuration

```bash
# Test email sending (requires valid credentials)
curl -X POST http://localhost:3000/api/test-email \
  -H "Content-Type: application/json" \
  -d '{"to": "test@example.com", "subject": "Test", "message": "Test email"}'
```

### 3. Test Authentication

```bash
# Test citizen registration
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123", "firstName": "Test", "lastName": "User"}'
```

## Troubleshooting

### Common Issues

#### 1. Database Connection Failed

**Error**: `Database connection failed`

**Solution**:

- Check `DATABASE_URL` format
- Ensure PostgreSQL is running
- Verify database exists
- Check user permissions

#### 2. Email Configuration Failed

**Error**: `Email configuration is not working`

**Solution**:

- Verify SMTP settings
- Check email credentials
- Ensure 2FA is enabled for Gmail
- Use app password instead of regular password

#### 3. JWT Token Issues

**Error**: `Token verification failed`

**Solution**:

- Check `JWT_SECRET` is set
- Ensure secret is consistent across restarts
- Verify token format in requests

#### 4. QR Code Generation Failed

**Error**: `Failed to generate QR code`

**Solution**:

- Check if `qrcode` package is installed
- Verify user has active digital ID
- Check database connectivity

### Debug Mode

Enable debug logging by setting:

```env
NODE_ENV=development
DEBUG=zeid-portal:*
```

### Logs

Check application logs for detailed error information:

```bash
# Development
npm run dev

# Production
npm run start
```

## Production Deployment

### 1. Environment Setup

```env
NODE_ENV=production
DATABASE_URL=your-production-database-url
JWT_SECRET=your-production-jwt-secret
SESSION_SECRET=your-production-session-secret
EMAIL_HOST=your-production-smtp-host
EMAIL_USER=your-production-email
EMAIL_PASSWORD=your-production-email-password
EMAIL_FROM=noreply@yourdomain.com
```

### 2. Build Application

```bash
npm run build
npm run start
```

### 3. Database Migration

```bash
# Backup existing data
pg_dump zeid_portal > backup.sql

# Run enhanced features migration
psql -d zeid_portal -f scripts/enhanced-features.sql
```

### 4. Monitoring

Set up monitoring for:

- Application health
- Database performance
- Email delivery rates
- Authentication failures
- QR code usage

## Support

For technical support:

1. Check the troubleshooting section above
2. Review logs for error details
3. Run system check: `node scripts/system-check.js`
4. Contact development team with error details

## Security Notes

- Never commit `.env` files to version control
- Use strong, unique secrets in production
- Regularly update dependencies
- Monitor for security vulnerabilities
- Implement proper access controls
- Use HTTPS in production
- Set up proper backup procedures
