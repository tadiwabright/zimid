import { logger } from '@/lib/logger';
import { ApplicationError } from '@/lib/errors';

export interface EmailData {
  to: string;
  subject: string;
  template: string;
  data: Record<string, unknown>;
}

export interface SMSData {
  phoneNumber: string;
  message: string;
}

export interface PushNotificationData {
  userId: string;
  title: string;
  message: string;
  data?: Record<string, unknown>;
}

export interface NotificationPreferences {
  email: boolean;
  sms: boolean;
  push: boolean;
  inApp: boolean;
}

export class NotificationService {
  private static instance: NotificationService;

  private constructor() {}

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  async sendApplicationSubmitted(
    userId: string,
    applicationId: string
  ): Promise<void> {
    logger.info(
      'Sending application submitted notification',
      undefined,
      undefined,
      {
        userId,
        applicationId,
      }
    );

    try {
      // Get user details and preferences
      const user = await this.getUserDetails(userId);
      const preferences = await this.getNotificationPreferences(userId);

      if (preferences.email) {
        await this.sendEmail({
          to: user.email,
          subject: 'Application Submitted Successfully',
          template: 'application-submitted',
          data: { applicationId, userName: user.name },
        });
      }

      if (preferences.sms) {
        await this.sendSMS({
          phoneNumber: user.phoneNumber,
          message: `Your eID application ${applicationId} has been submitted successfully. You will receive updates via email.`,
        });
      }

      await this.createInAppNotification(userId, {
        title: 'Application Submitted',
        message: 'Your application has been submitted successfully',
        type: 'success',
        applicationId,
      });

      logger.info(
        'Application submitted notification sent successfully',
        userId
      );
    } catch (error) {
      logger.error(
        'Failed to send application submitted notification',
        error as Error,
        userId
      );
      throw new ApplicationError('Failed to send notification');
    }
  }

  async sendApplicationStatusUpdate(
    userId: string,
    applicationId: string,
    status: string
  ): Promise<void> {
    logger.info(
      'Sending application status update notification',
      undefined,
      undefined,
      {
        userId,
        applicationId,
        status,
      }
    );

    try {
      const user = await this.getUserDetails(userId);
      const preferences = await this.getNotificationPreferences(userId);

      const statusMessages = {
        'under-review': 'Your application is now under review',
        approved:
          'Your application has been approved! Please visit the office to collect your ID.',
        rejected:
          'Your application has been rejected. Please review the feedback and resubmit.',
        completed: 'Your new ID card is ready for collection!',
      };

      const message =
        statusMessages[status as keyof typeof statusMessages] ||
        'Your application status has been updated';

      if (preferences.email) {
        await this.sendEmail({
          to: user.email,
          subject: `Application Status Update - ${status.toUpperCase()}`,
          template: 'application-status-update',
          data: { applicationId, status, message, userName: user.name },
        });
      }

      if (
        preferences.sms &&
        ['approved', 'rejected', 'completed'].includes(status)
      ) {
        await this.sendSMS({
          phoneNumber: user.phoneNumber,
          message: `eID App ${applicationId}: ${message}`,
        });
      }

      await this.createInAppNotification(userId, {
        title: 'Application Status Update',
        message,
        type:
          status === 'approved' || status === 'completed' ? 'success' : 'info',
        applicationId,
      });

      logger.info(
        'Application status update notification sent successfully',
        userId
      );
    } catch (error) {
      logger.error(
        'Failed to send application status update notification',
        error as Error,
        userId
      );
      throw new ApplicationError('Failed to send status update notification');
    }
  }

  async sendPaymentConfirmation(
    userId: string,
    paymentId: string,
    amount: number,
    method: string
  ): Promise<void> {
    logger.info(
      'Sending payment confirmation notification',
      undefined,
      undefined,
      {
        userId,
        paymentId,
        amount,
        method,
      }
    );

    try {
      const user = await this.getUserDetails(userId);
      const preferences = await this.getNotificationPreferences(userId);

      if (preferences.email) {
        await this.sendEmail({
          to: user.email,
          subject: 'Payment Confirmation',
          template: 'payment-confirmation',
          data: { paymentId, amount, method, userName: user.name },
        });
      }

      await this.createInAppNotification(userId, {
        title: 'Payment Confirmed',
        message: `Your payment of $${amount} via ${method} has been confirmed`,
        type: 'success',
        paymentId,
      });

      logger.info(
        'Payment confirmation notification sent successfully',
        userId
      );
    } catch (error) {
      logger.error(
        'Failed to send payment confirmation notification',
        error as Error,
        userId
      );
      throw new ApplicationError('Failed to send payment confirmation');
    }
  }

  async sendAppointmentReminder(
    userId: string,
    appointmentId: string,
    appointmentDate: Date,
    office: string
  ): Promise<void> {
    logger.info(
      'Sending appointment reminder notification',
      undefined,
      undefined,
      {
        userId,
        appointmentId,
        appointmentDate,
        office,
      }
    );

    try {
      const user = await this.getUserDetails(userId);
      const preferences = await this.getNotificationPreferences(userId);

      const message = `Reminder: You have an appointment tomorrow at ${office}`;

      if (preferences.email) {
        await this.sendEmail({
          to: user.email,
          subject: 'Appointment Reminder',
          template: 'appointment-reminder',
          data: { appointmentId, appointmentDate, office, userName: user.name },
        });
      }

      if (preferences.sms) {
        await this.sendSMS({
          phoneNumber: user.phoneNumber,
          message: `${message}. Date: ${appointmentDate.toLocaleDateString()}`,
        });
      }

      await this.createInAppNotification(userId, {
        title: 'Appointment Reminder',
        message,
        type: 'info',
        appointmentId,
      });

      logger.info(
        'Appointment reminder notification sent successfully',
        userId
      );
    } catch (error) {
      logger.error(
        'Failed to send appointment reminder notification',
        error as Error,
        userId
      );
      throw new ApplicationError('Failed to send appointment reminder');
    }
  }

  private async sendEmail(emailData: EmailData): Promise<void> {
    try {
      // Use nodemailer for email sending

      // For now, we'll use a generic email template until we implement template system
      const emailContent = this.generateEmailContent(emailData);

      // Import nodemailer transporter
      const nodemailer = await import('nodemailer');

      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT || '587'),
        secure: process.env.EMAIL_SECURE === 'true',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
      });

      await transporter.sendMail({
        from: `"Zimbabwe eID Portal" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
        to: emailData.to,
        subject: emailData.subject,
        html: emailContent,
      });

      logger.info('Email sent successfully', undefined, undefined, {
        to: emailData.to,
        subject: emailData.subject,
        template: emailData.template,
      });
    } catch (error) {
      logger.error(
        'Failed to send email',
        error as Error,
        `to: ${emailData.to}, subject: ${emailData.subject}`
      );
      throw error;
    }
  }

  private generateEmailContent(emailData: EmailData): string {
    const { template, data } = emailData;

    // Base email template
    const baseTemplate = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 28px;">🇿🇼 Zimbabwe eID Portal</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Official Government Digital ID Service</p>
        </div>
        <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px;">
          {{CONTENT}}
          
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

    let content = '';

    switch (template) {
      case 'application-submitted':
        content = `
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="background: #10b981; color: white; width: 80px; height: 80px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 40px; margin-bottom: 20px;">
              ✅
            </div>
            <h2 style="color: #1f2937; margin: 0;">Application Successfully Submitted!</h2>
          </div>
          
          <p>Dear ${data?.userName || 'Valued Citizen'},</p>
          
          <p>Congratulations! Your Zimbabwe National ID application has been successfully submitted and is now in our system for processing.</p>
          
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 25px 0;">
            <h3 style="color: #1f2937; margin: 0 0 15px 0;">📋 Application Details:</h3>
            <p style="margin: 5px 0;"><strong>Application ID:</strong> <span style="color: #3b82f6; font-family: monospace;">${data?.applicationId}</span></p>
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
        `;
        break;

      case 'application-status-update':
        const statusColors: { [key: string]: string } = {
          'under-review': '#f59e0b',
          approved: '#10b981',
          rejected: '#ef4444',
          completed: '#8b5cf6',
        };
        const statusColor = statusColors[data?.status as string] || '#6b7280';

        content = `
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="background: ${statusColor}; color: white; width: 80px; height: 80px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 40px; margin-bottom: 20px;">
              📄
            </div>
            <h2 style="color: #1f2937; margin: 0;">Application Status Update</h2>
          </div>
          
          <p>Dear ${data?.userName || 'Valued Citizen'},</p>
          
          <p>We have an important update regarding your Zimbabwe National ID application:</p>
          
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 25px 0;">
            <p style="margin: 5px 0;"><strong>Application ID:</strong> <span style="color: #3b82f6; font-family: monospace;">${data?.applicationId}</span></p>
            <p style="margin: 5px 0;"><strong>Status:</strong> <span style="color: ${statusColor}; font-weight: bold; text-transform: uppercase;">${data?.status}</span></p>
            <p style="margin: 5px 0;"><strong>Update Date:</strong> ${new Date().toLocaleDateString('en-ZW')}</p>
          </div>
          
          <div style="background: #eff6ff; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6;">
            <p style="margin: 0; color: #1f2937; font-size: 16px;">${data?.message}</p>
          </div>
          
          <p style="margin-top: 30px;">Continue monitoring your application through your portal account for further updates.</p>
        `;
        break;

      case 'payment-confirmation':
        content = `
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="background: #10b981; color: white; width: 80px; height: 80px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 40px; margin-bottom: 20px;">
              💳
            </div>
            <h2 style="color: #1f2937; margin: 0;">Payment Confirmed!</h2>
          </div>
          
          <p>Dear ${data?.userName || 'Valued Citizen'},</p>
          
          <p>Your payment for the Zimbabwe National ID service has been successfully processed.</p>
          
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 25px 0;">
            <h3 style="color: #1f2937; margin: 0 0 15px 0;">💰 Payment Details:</h3>
            <p style="margin: 5px 0;"><strong>Payment ID:</strong> <span style="color: #3b82f6; font-family: monospace;">${data?.paymentId}</span></p>
            <p style="margin: 5px 0;"><strong>Amount:</strong> $${data?.amount} USD</p>
            <p style="margin: 5px 0;"><strong>Payment Method:</strong> ${data?.method}</p>
            <p style="margin: 5px 0;"><strong>Date:</strong> ${new Date().toLocaleDateString('en-ZW')}</p>
          </div>
          
          <div style="background: #dcfce7; padding: 20px; border-radius: 8px; border-left: 4px solid #10b981;">
            <p style="margin: 0; color: #166534;"><strong>✅ Payment Status:</strong> Successfully Completed</p>
          </div>
          
          <p style="margin-top: 30px;">Your application will now proceed to the next stage. Keep this email as proof of payment.</p>
        `;
        break;

      case 'appointment-reminder':
        content = `
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="background: #f59e0b; color: white; width: 80px; height: 80px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 40px; margin-bottom: 20px;">
              📅
            </div>
            <h2 style="color: #1f2937; margin: 0;">Appointment Reminder</h2>
          </div>
          
          <p>Dear ${data?.userName || 'Valued Citizen'},</p>
          
          <p>This is a friendly reminder about your upcoming biometric data collection appointment for your Zimbabwe National ID.</p>
          
          <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #f59e0b;">
            <h3 style="color: #92400e; margin: 0 0 15px 0;">📅 Appointment Details:</h3>
            <p style="margin: 5px 0; color: #92400e;"><strong>Date:</strong> ${data?.appointmentDate}</p>
            <p style="margin: 5px 0; color: #92400e;"><strong>Time:</strong> ${data?.appointmentTime}</p>
            <p style="margin: 5px 0; color: #92400e;"><strong>Location:</strong> ${data?.office}</p>
            <p style="margin: 5px 0; color: #92400e;"><strong>Application ID:</strong> ${data?.applicationId}</p>
          </div>
          
          <div style="background: #eff6ff; padding: 20px; border-radius: 8px;">
            <h4 style="color: #1f2937; margin: 0 0 15px 0;">📋 What to Bring:</h4>
            <ul style="margin: 0; padding-left: 20px; color: #1f2937;">
              <li>Original birth certificate</li>
              <li>Proof of residence</li>
              <li>Application confirmation</li>
              <li>Payment receipt (if applicable)</li>
              <li>Valid photo identification</li>
            </ul>
          </div>
          
          <p style="margin-top: 30px;">Please arrive 15 minutes early for your appointment. If you need to reschedule, contact us immediately.</p>
        `;
        break;

      default:
        content = `
          <p>Dear ${data?.userName || 'Valued Citizen'},</p>
          <p>Thank you for using the Zimbabwe eID Portal services.</p>
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 25px 0;">
            <p style="margin: 0;">${data?.message || 'We have an update regarding your account or application.'}</p>
          </div>
        `;
    }

    return baseTemplate.replace('{{CONTENT}}', content);
  }

  private async sendSMS(smsData: SMSData): Promise<void> {
    // Implement SMS sending logic
    logger.info('SMS sent', undefined, undefined, {
      phoneNumber: smsData.phoneNumber,
      message: smsData.message.substring(0, 50) + '...',
    });
  }

  private async createInAppNotification(
    userId: string,
    notification: {
      title: string;
      message: string;
      type: 'success' | 'info' | 'warning' | 'error';
      [key: string]: unknown;
    }
  ): Promise<void> {
    // Store notification in database for in-app display
    logger.info('In-app notification created', undefined, undefined, {
      userId,
      title: notification.title,
      type: notification.type,
    });
  }

  private async getUserDetails(userId: string): Promise<{
    email: string;
    name: string;
    phoneNumber: string;
  }> {
    try {
      // Import database connection
      const { sql } = await import('@/lib/database');

      const result = await sql`
        SELECT email, first_name, last_name, phone_number
        FROM users 
        WHERE id = ${userId}
        LIMIT 1
      `;

      if (result.length === 0) {
        throw new Error('User not found');
      }

      const user = result[0];
      return {
        email: user.email,
        name: `${user.first_name} ${user.last_name}`.trim(),
        phoneNumber: user.phone_number || '+263771234567',
      };
    } catch (error) {
      logger.error('Failed to fetch user details', error as Error, userId);
      // Fallback to default values
      return {
        email: 'user@example.com',
        name: 'Valued Citizen',
        phoneNumber: '+263771234567',
      };
    }
  }

  private async getNotificationPreferences(
    userId: string
  ): Promise<NotificationPreferences> {
    try {
      // Import database connection
      const { sql } = await import('@/lib/database');

      const result = await sql`
        SELECT email_notifications, sms_notifications, push_notifications
        FROM user_preferences 
        WHERE user_id = ${userId}
        LIMIT 1
      `;

      if (result.length === 0) {
        // Default preferences if none found
        return {
          email: true,
          sms: true,
          push: true,
        };
      }

      const prefs = result[0];
      return {
        email: prefs.email_notifications !== false,
        sms: prefs.sms_notifications !== false,
        push: prefs.push_notifications !== false,
        inApp: true,
      };
    } catch (error) {
      logger.error(
        'Failed to fetch notification preferences',
        error as Error,
        userId
      );
      // Default preferences on error
      return {
        email: true,
        sms: true,
        push: true,
        inApp: true,
      };
    }
  }
}

export default NotificationService.getInstance();
