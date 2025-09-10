import { type NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { sql } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { applicationId, amount, phoneNumber } = await request.json();

    // Validate input
    if (!applicationId || !amount || !phoneNumber) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate phone number format (Zimbabwe)
    const phoneRegex = /^(\+263|0)(7[0-9]|8[6-9])[0-9]{7}$/;
    if (!phoneRegex.test(phoneNumber)) {
      return NextResponse.json(
        { error: 'Invalid Zimbabwe phone number' },
        { status: 400 }
      );
    }

    // Generate payment reference
    const paymentRef = `EIDP${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    // In a real implementation, you would integrate with EcoCash API
    // For now, we'll simulate the payment process
    const ecocashResponse = await simulateEcocashPayment({
      phoneNumber,
      amount,
      reference: paymentRef,
      description: `Zimbabwe eID Application Payment - ${applicationId}`,
    });

    if (ecocashResponse.success) {
      // Record payment in database
      await sql`
        INSERT INTO payments (
          id, user_id, application_id, amount, currency, method, 
          reference, phone_number, status, created_at, updated_at
        ) VALUES (
          ${crypto.randomUUID()},
          ${payload.userId},
          ${applicationId},
          ${amount},
          'USD',
          'ecocash',
          ${paymentRef},
          ${phoneNumber},
          'completed',
          NOW(),
          NOW()
        )
      `;

      // Update application status
      await sql`
        UPDATE applications 
        SET status = 'paid', updated_at = NOW()
        WHERE id = ${applicationId} AND user_id = ${payload.userId}
      `;

      return NextResponse.json({
        success: true,
        reference: paymentRef,
        message:
          'Payment successful! Check your phone for EcoCash confirmation.',
        transactionId: ecocashResponse.transactionId,
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          error: ecocashResponse.error || 'Payment failed',
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('EcoCash payment error:', error);
    return NextResponse.json(
      { error: 'Payment processing failed' },
      { status: 500 }
    );
  }
}

// Simulate EcoCash payment (replace with actual EcoCash API integration)
async function simulateEcocashPayment(paymentData: {
  phoneNumber: string;
  amount: number;
  reference: string;
  description: string;
}) {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // Simulate success/failure (90% success rate)
  const isSuccess = Math.random() > 0.1;

  if (isSuccess) {
    return {
      success: true,
      transactionId: `EC${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      message: 'Payment successful',
    };
  } else {
    return {
      success: false,
      error: 'Insufficient balance or payment declined',
    };
  }
}
