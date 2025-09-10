import nodemailer from 'nodemailer';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export async function sendLoginSuccessEmail(email: string, firstName: string) {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: 'Login Successful - Zimbabwe eID Portal',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Welcome back, ${firstName}!</h2>
          <p>Your login to the Zimbabwe eID Portal was successful.</p>
          <p><strong>Login Time:</strong> ${new Date().toLocaleString('en-US', { timeZone: 'Africa/Harare' })}</p>
          <p><strong>Location:</strong> ${process.env.NODE_ENV === 'production' ? 'Production Server' : 'Development Server'}</p>
          <hr style="border: 1px solid #e5e7eb; margin: 20px 0;">
          <p style="color: #6b7280; font-size: 14px;">
            If you didn't attempt this login, please contact support immediately.
          </p>
          <p style="color: #6b7280; font-size: 14px;">
            This is an automated message from the Zimbabwe eID Portal System.
          </p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Login success email sent to ${email}`);
  } catch (error) {
    console.error('Error sending login success email:', error);
    // Don't throw error - email failure shouldn't break login
  }
}

export async function sendOTPEmail(
  email: string,
  firstName: string,
  otpCode: string
) {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: 'OTP Code - Zimbabwe eID Portal Staff Access',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">OTP Code for Staff Access</h2>
          <p>Hello ${firstName},</p>
          <p>You have requested access to the Zimbabwe eID Portal Staff Dashboard.</p>
          <p>Your One-Time Password (OTP) is:</p>
          <div style="background-color: #f3f4f6; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
            <h1 style="color: #2563eb; font-size: 32px; margin: 0; letter-spacing: 5px;">${otpCode}</h1>
          </div>
          <p><strong>This code will expire in 10 minutes.</strong></p>
          <p><strong>Login Time:</strong> ${new Date().toLocaleString('en-US', { timeZone: 'Africa/Harare' })}</p>
          <hr style="border: 1px solid #e5e7eb; margin: 20px 0;">
          <p style="color: #6b7280; font-size: 14px;">
            If you didn't request this OTP, please contact support immediately.
          </p>
          <p style="color: #6b7280; font-size: 14px;">
            This is an automated message from the Zimbabwe eID Portal System.
          </p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`OTP email sent to ${email}`);
  } catch (error) {
    console.error('Error sending OTP email:', error);
    throw new Error('Failed to send OTP email');
  }
}

export async function sendVerificationEmail(
  email: string,
  firstName: string,
  verificationToken: string
) {
  try {
    const verificationUrl = `${process.env.NEXTAUTH_URL}/auth/verify?token=${verificationToken}`;

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: 'Verify Your Account - Zimbabwe eID Portal',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Welcome to Zimbabwe eID Portal!</h2>
          <p>Hello ${firstName},</p>
          <p>Thank you for registering with the Zimbabwe eID Portal. Please verify your email address to activate your account.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Verify Email Address
            </a>
          </div>
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #2563eb;">${verificationUrl}</p>
          <hr style="border: 1px solid #e5e7eb; margin: 20px 0;">
          <p style="color: #6b7280; font-size: 14px;">
            This verification link will expire in 24 hours.
          </p>
          <p style="color: #6b7280; font-size: 14px;">
            This is an automated message from the Zimbabwe eID Portal System.
          </p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Verification email sent to ${email}`);
  } catch (error) {
    console.error('Error sending verification email:', error);
    throw new Error('Failed to send verification email');
  }
}

/**
 * Send application confirmation email to citizens
 */
export async function sendConfirmationEmail(
  to: string,
  applicationId: string
): Promise<void> {
  const mailOptions: EmailOptions = {
    to,
    subject: 'eID Application Received',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a5276;">Your eID Application Has Been Received</h2>
        <p>Thank you for submitting your application for a Zimbabwean electronic ID.</p>
        
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Application ID:</strong> ${applicationId}</p>
          <p><strong>Status:</strong> Submitted for review</p>
        </div>
        
        <p>You can track the status of your application by logging into your account at any time.</p>
        
        <p>If you have any questions, please contact our support team at <a href="mailto:support@eid.gov.zw">support@eid.gov.zw</a>.</p>
        
        <p style="margin-top: 30px; font-size: 0.9em; color: #666;">
          This is an automated message. Please do not reply directly to this email.
        </p>
      </div>
    `,
  };

  try {
    await transporter.sendMail({
      from: `"Zimbabwe eID System" <${process.env.EMAIL_FROM}>`,
      ...mailOptions,
    });
    console.log('Confirmation email sent to:', to);
  } catch (error) {
    console.error('Failed to send confirmation email:', error);
    throw new Error('Failed to send confirmation email');
  }
}

/**
 * Send appointment reminder emails
 */
export async function sendAppointmentReminder(
  to: string,
  name: string,
  details: {
    date: string;
    time: string;
    location: string;
    applicationId: string;
  }
): Promise<void> {
  const mailOptions: EmailOptions = {
    to,
    subject: 'Upcoming eID Appointment Reminder',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a5276;">Appointment Reminder</h2>
        <p>Dear ${name},</p>
        <p>This is a reminder for your upcoming eID appointment:</p>
        
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Date:</strong> ${details.date}</p>
          <p><strong>Time:</strong> ${details.time}</p>
          <p><strong>Location:</strong> ${details.location}</p>
          <p><strong>Application ID:</strong> ${details.applicationId}</p>
        </div>
        
        <p>Please bring all required documents with you to the appointment.</p>
        
        <p>If you need to reschedule or have any questions, please contact our support team at <a href="mailto:support@eid.gov.zw">support@eid.gov.zw</a>.</p>
        
        <p style="margin-top: 30px; font-size: 0.9em; color: #666;">
          This is an automated message. Please do not reply directly to this email.
        </p>
      </div>
    `,
  };

  try {
    await transporter.sendMail({
      from: `"Zimbabwe eID System" <${process.env.EMAIL_FROM}>`,
      ...mailOptions,
    });
    console.log('Appointment reminder sent to:', to);
  } catch (error) {
    console.error('Failed to send appointment reminder:', error);
    throw new Error('Failed to send appointment reminder');
  }
}

/**
 * Verify email configuration is working
 */
export async function verifyEmailConfig(): Promise<boolean> {
  try {
    await transporter.verify();
    return true;
  } catch (error) {
    console.error('Email configuration verification failed:', error);
    return false;
  }
}
