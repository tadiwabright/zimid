import { type NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/nextauth';

export async function POST(request: NextRequest) {
  try {
    // Verify staff authentication using NextAuth session
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized - Please login again' },
        { status: 401 }
      );
    }

    // Verify user has staff permissions
    const userRole = session.user.role;
    if (!userRole || userRole === 'citizen') {
      return NextResponse.json(
        {
          success: false,
          message: 'Access denied - Staff permissions required',
        },
        { status: 403 }
      );
    }

    const { recipientEmail, recipientName, subject, message } =
      await request.json();

    if (!recipientEmail || !subject || !message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // In a real application, you would integrate with an email service like:
    // - SendGrid
    // - AWS SES
    // - Nodemailer
    // For now, we'll simulate sending the email

    console.log(`Email sent to: ${recipientName} (${recipientEmail})`);
    console.log(`Subject: ${subject}`);
    console.log(`Message: ${message}`);

    // Simulate email sending delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    return NextResponse.json({
      message: 'Email sent successfully',
      recipient: recipientEmail,
      subject: subject,
    });
  } catch (error) {
    console.error('Email sending error:', error);
    return NextResponse.json(
      { error: 'Failed to send email' },
      { status: 500 }
    );
  }
}
