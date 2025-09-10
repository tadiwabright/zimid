# Zimbabwe National eID Portal

A comprehensive digital identity management system for Zimbabwe's National Identity Card applications, renewals, and replacements.

## 🚀 Features

- **User Authentication**: Secure login/registration with NextAuth.js
- **Application Management**: Online ID applications with document upload
- **OCR Processing**: Automatic document scanning and text extraction
- **Payment Integration**: Secure payment processing for fees
- **Admin Dashboard**: Staff management and system administration
- **AI Assistant**: Chatbot for user guidance
- **Real-time Notifications**: Email and in-app notifications
- **Responsive Design**: Mobile-first UI with Tailwind CSS

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: Radix UI
- **Database**: PostgreSQL (Neon)
- **Authentication**: NextAuth.js
- **Payments**: EcoCash, InnBucks integration
- **OCR**: Document processing with confidence scoring
- **Deployment**: Vercel-ready

## 📋 Prerequisites

- Node.js 18+
- PostgreSQL database
- Git

## 🚀 Getting Started

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd eid_portal
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Fill in your database URL, API keys, and secrets.

4. **Set up the database**

   ```bash
   # Run database migrations
   psql -d your_database -f scripts/init-database.sql
   psql -d your_database -f scripts/ocr-database.sql
   ```

5. **Run the development server**

   ```bash
   npm run dev
   ```

6. **Open [http://localhost:3000](http://localhost:3000)**

## 📁 Project Structure

```
eid_portal/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # User dashboard
│   └── admin/             # Admin panel
├── components/            # Reusable UI components
├── lib/                   # Utility functions and configs
├── scripts/               # Database and setup scripts
├── docs/                  # Documentation
└── public/                # Static assets
```

## 🧪 Testing

```bash
# Run linting
npm run lint

# Run tests (when implemented)
npm run test

# Run build
npm run build
```

## 📚 Documentation

Detailed documentation is available in the `docs/` directory:

- [Implementation Summary](docs/IMPLEMENTATION_SUMMARY.md)
- [Configuration Guide](docs/CONFIGURATION_GUIDE.md)
- [Authentication](docs/AUTHENTICATION_FIXES.md)
- [OCR Features](docs/OCR_AND_PAYMENT_FEATURES.md)

## 🚀 Deployment

### Vercel (Recommended)

1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push

### Manual Deployment

```bash
npm run build
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

This project is proprietary software for the Government of Zimbabwe.

## 📞 Support

For support, please contact the development team or create an issue in this repository.

---

**Built with ❤️ for Zimbabwe's Digital Transformation**
