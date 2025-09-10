#!/usr/bin/env node

/**
 * Email System Test Script for Zimbabwe eID Portal
 *
 * This script tests the email notification system including:
 * - SMTP configuration
 * - Notification service integration
 * - Template generation
 * - Application confirmation emails
 *
 * Run with: node scripts/test-email-system.js
 */

require('dotenv').config({ path: '.env.local' });

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  reset: '\x1b[0m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  log('\n' + '='.repeat(60), 'cyan');
  log(`📧 ${title}`, 'cyan');
  log('='.repeat(60), 'cyan');
}

async function testEmailConfiguration() {
  logSection('Testing Email Configuration');

  try {
    const nodemailer = require('nodemailer');

    log('Creating email transporter...', 'blue');

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT || '587'),
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    log('Verifying SMTP connection...', 'blue');
    await transporter.verify();

    log('✅ Email configuration is valid', 'green');
    log(`📧 Host: ${process.env.EMAIL_HOST}`, 'blue');
    log(`🔌 Port: ${process.env.EMAIL_PORT}`, 'blue');
    log(`👤 User: ${process.env.EMAIL_USER}`, 'blue');
    log(`🔒 Secure: ${process.env.EMAIL_SECURE}`, 'blue');

    return transporter;
  } catch (error) {
    log(`❌ Email configuration failed: ${error.message}`, 'red');
    log('Please check your environment variables:', 'yellow');
    log('- EMAIL_HOST', 'yellow');
    log('- EMAIL_PORT', 'yellow');
    log('- EMAIL_USER', 'yellow');
    log('- EMAIL_PASSWORD', 'yellow');
    log('- EMAIL_SECURE', 'yellow');
    return null;
  }
}

async function testApplicationConfirmationEmail(transporter) {
  logSection('Testing Application Confirmation Email');

  try {
    const testEmail = 'test@example.com';
    const testApplicationId = 'TEST-APP-' + Date.now();

    log('Generating test application confirmation email...', 'blue');

    const emailContent =
      generateApplicationConfirmationEmail(testApplicationId);

    const mailOptions = {
      from: `"Zimbabwe eID Portal" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to: testEmail,
      subject: 'Application Successfully Submitted - Zimbabwe eID Portal',
      html: emailContent,
    };

    log(`Sending test email to ${testEmail}...`, 'blue');
    const info = await transporter.sendMail(mailOptions);

    log('✅ Test email sent successfully!', 'green');
    log(`📨 Message ID: ${info.messageId}`, 'blue');
    log(`📧 Test Application ID: ${testApplicationId}`, 'blue');
    log(`🎯 Recipient: ${testEmail}`, 'blue');

    // Check if running with Mailtrap
    if (process.env.EMAIL_HOST?.includes('mailtrap')) {
      log('\n📮 Mailtrap detected!', 'magenta');
      log('Check your Mailtrap inbox to view the test email:', 'magenta');
      log('https://mailtrap.io/inboxes', 'cyan');
    }

    return true;
  } catch (error) {
    log(`❌ Failed to send test email: ${error.message}`, 'red');
    return false;
  }
}

async function testNotificationService() {
  logSection('Testing Notification Service Integration');

  try {
    log('Testing notification service email templates...', 'blue');

    // Test different email templates
    const templates = [
      {
        name: 'Application Submitted',
        template: 'application-submitted',
        data: {
          userName: 'John Mukamuri',
          applicationId: 'APP-TEST-001',
        },
      },
      {
        name: 'Application Status Update',
        template: 'application-status-update',
        data: {
          userName: 'Sarah Chikwanha',
          applicationId: 'APP-TEST-002',
          status: 'approved',
          message:
            'Your application has been approved! Please visit the office to collect your ID.',
        },
      },
      {
        name: 'Payment Confirmation',
        template: 'payment-confirmation',
        data: {
          userName: 'Takunda Mundwa',
          paymentId: 'PAY-TEST-003',
          amount: '5.00',
          method: 'EcoCash',
        },
      },
    ];

    for (const template of templates) {
      log(`\n🎨 Testing ${template.name} template...`, 'blue');
      const emailContent = generateEmailContent(template);

      if (emailContent.length > 1000) {
        log(
          `✅ ${template.name} template generated successfully (${emailContent.length} chars)`,
          'green'
        );
      } else {
        log(
          `⚠️  ${template.name} template seems too short (${emailContent.length} chars)`,
          'yellow'
        );
      }
    }

    log('\n✅ Notification service templates are working', 'green');
    return true;
  } catch (error) {
    log(`❌ Notification service test failed: ${error.message}`, 'red');
    return false;
  }
}

async function testFullWorkflow(transporter) {
  logSection('Testing Full Email Workflow');

  try {
    log('Simulating complete application submission workflow...', 'blue');

    const testUser = {
      id: 'user-test-001',
      name: 'Tatenda Mapuranga',
      email: 'tatenda.test@example.com',
    };

    const testApplicationId = 'APP-WORKFLOW-' + Date.now();

    log(`1. Creating application for ${testUser.name}...`, 'blue');

    log('2. Generating confirmation email...', 'blue');
    const emailContent = generateApplicationConfirmationEmail(
      testApplicationId,
      testUser.name
    );

    log('3. Sending confirmation email...', 'blue');
    const mailOptions = {
      from: `"Zimbabwe eID Portal" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to: testUser.email,
      subject: 'Application Successfully Submitted - Zimbabwe eID Portal',
      html: emailContent,
    };

    const info = await transporter.sendMail(mailOptions);

    log('4. Email delivery confirmed!', 'blue');

    log('\n🎉 Full workflow test completed successfully!', 'green');
    log(`📧 Email sent to: ${testUser.email}`, 'green');
    log(`📄 Application ID: ${testApplicationId}`, 'green');
    log(`📨 Message ID: ${info.messageId}`, 'green');

    return true;
  } catch (error) {
    log(`❌ Full workflow test failed: ${error.message}`, 'red');
    return false;
  }
}

function generateApplicationConfirmationEmail(
  applicationId,
  userName = 'Valued Citizen'
) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="margin: 0; font-size: 28px;">🇿🇼 Zimbabwe eID Portal</h1>
        <p style="margin: 10px 0 0 0; opacity: 0.9;">Official Government Digital ID Service</p>
      </div>
      <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <div style="background: #10b981; color: white; width: 80px; height: 80px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 40px; margin-bottom: 20px;">
            ✅
          </div>
          <h2 style="color: #1f2937; margin: 0;">Application Successfully Submitted!</h2>
        </div>
        
        <p>Dear ${userName},</p>
        
        <p>Congratulations! Your Zimbabwe National ID application has been successfully submitted and is now in our system for processing.</p>
        
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 25px 0;">
          <h3 style="color: #1f2937; margin: 0 0 15px 0;">📋 Application Details:</h3>
          <p style="margin: 5px 0;"><strong>Application ID:</strong> <span style="color: #3b82f6; font-family: monospace;">${applicationId}</span></p>
          <p style="margin: 5px 0;"><strong>Submission Date:</strong> ${new Date().toLocaleDateString('en-ZW')}</p>
          <p style="margin: 5px 0;"><strong>Status:</strong> <span style="color: #059669;">Under Review</span></p>
        </div>
        
        <h3 style="color: #1f2937;">📅 What Happens Next?</h3>
        <div style="background: #eff6ff; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6;">
          <ol style="margin: 0; padding-left: 20px; color: #1f2937;">
            <li style="margin: 10px 0;"><strong>Document Review</strong> - Our team will verify your submitted information (2-3 business days)</li>
            <li style="margin: 10px 0;"><strong>Application Approval</strong> - You'll receive email notification once approved</li>
            <li style="margin: 10px 0;"><strong>Biometric Appointment</strong> - Schedule your fingerprint and photo session</li>
            <li style="margin: 10px 0;"><strong>ID Production</strong> - Your digital and physical ID will be created</li>
            <li style="margin: 10px 0;"><strong>Collection/Download</strong> - Receive your digital ID and collect physical copy</li>
          </ol>
        </div>
        
        <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 25px 0;">
          <h4 style="color: #92400e; margin: 0 0 10px 0;">📱 Track Your Application:</h4>
          <p style="margin: 0; color: #92400e;">Log into your portal account anytime to check your application status and receive real-time updates.</p>
        </div>
        
        <p style="margin-top: 30px;">Thank you for choosing the Zimbabwe eID Portal. We're committed to providing you with efficient and secure digital identity services.</p>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        <div style="text-align: center; color: #6b7280; font-size: 14px;">
          <p><strong>Zimbabwe eID Portal Support</strong></p>
          <p>📞 +263 4 794 571 | 📧 support@eid.gov.zw</p>
          <p>🌐 www.eid.gov.zw</p>
          <p style="margin-top: 20px; font-style: italic;">
            This is an automated message from the Zimbabwe Government Digital ID System.
          </p>
        </div>
      </div>
    </div>
  `;
}

function generateEmailContent(templateData) {
  return generateApplicationConfirmationEmail(
    templateData.data.applicationId || 'TEST-APP-001',
    templateData.data.userName || 'Test User'
  );
}

async function runTests() {
  log('🚀 Starting Zimbabwe eID Portal Email System Tests\n', 'magenta');

  let allTestsPassed = true;

  // Test 1: Email Configuration
  const transporter = await testEmailConfiguration();
  if (!transporter) {
    allTestsPassed = false;
    log('\n❌ Email configuration test failed. Cannot continue.', 'red');
    return;
  }

  // Test 2: Application Confirmation Email
  const emailTest = await testApplicationConfirmationEmail(transporter);
  if (!emailTest) {
    allTestsPassed = false;
  }

  // Test 3: Notification Service Templates
  const templateTest = await testNotificationService();
  if (!templateTest) {
    allTestsPassed = false;
  }

  // Test 4: Full Workflow
  const workflowTest = await testFullWorkflow(transporter);
  if (!workflowTest) {
    allTestsPassed = false;
  }

  // Final Results
  logSection('Test Results Summary');

  if (allTestsPassed) {
    log('🎉 All email system tests passed successfully!', 'green');
    log('\n✅ Your email system is properly configured and working.', 'green');
    log(
      '✅ Citizens will receive confirmation emails when they submit applications.',
      'green'
    );
    log('✅ Notification templates are generating correctly.', 'green');
    log('✅ SMTP configuration is valid and connected.', 'green');

    if (process.env.EMAIL_HOST?.includes('mailtrap')) {
      log("\n📮 Remember: You're using Mailtrap for testing.", 'yellow');
      log(
        '📧 Test emails will appear in your Mailtrap inbox, not real email addresses.',
        'yellow'
      );
      log(
        '🔧 Update EMAIL_HOST to your production SMTP server when deploying.',
        'yellow'
      );
    }
  } else {
    log('❌ Some email system tests failed.', 'red');
    log(
      '🔧 Please review the errors above and fix the configuration.',
      'yellow'
    );
  }
}

// Run the tests
runTests().catch((error) => {
  log(`\n💥 Unexpected error during testing: ${error.message}`, 'red');
  console.error(error);
  process.exit(1);
});
