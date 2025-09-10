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

    const { applicationId, amount, cardDetails } = await request.json();

    // Validate input
    if (!applicationId || !amount || !cardDetails) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate card details
    if (
      !cardDetails.cardNumber ||
      !cardDetails.expiryDate ||
      !cardDetails.cvv ||
      !cardDetails.cardholderName
    ) {
      return NextResponse.json(
        { error: 'Missing card details' },
        { status: 400 }
      );
    }

    // Basic card validation
    const cardNumber = cardDetails.cardNumber.replace(/\s/g, '');
    if (cardNumber.length < 13 || cardNumber.length > 19) {
      return NextResponse.json(
        { error: 'Invalid card number' },
        { status: 400 }
      );
    }

    if (cardDetails.cvv.length < 3 || cardDetails.cvv.length > 4) {
      return NextResponse.json({ error: 'Invalid CVV' }, { status: 400 });
    }

    // Validate expiry date format (MM/YY)
    const expiryRegex = /^(0[1-9]|1[0-2])\/([0-9]{2})$/;
    if (!expiryRegex.test(cardDetails.expiryDate)) {
      return NextResponse.json(
        { error: 'Invalid expiry date format. Use MM/YY' },
        { status: 400 }
      );
    }

    // Check if card is expired
    const [month, year] = cardDetails.expiryDate.split('/');
    const expiryDate = new Date(2000 + parseInt(year), parseInt(month) - 1);
    if (expiryDate < new Date()) {
      return NextResponse.json({ error: 'Card has expired' }, { status: 400 });
    }

    // Generate payment reference
    const paymentRef = `EIDP${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    // In a real implementation, you would integrate with a payment gateway like:
    // - Stripe
    // - PayPal
    // - Square
    // - Local Zimbabwean payment processors

    // For now, we'll simulate the payment process
    const bankCardResponse = await simulateBankCardPayment({
      cardNumber: cardNumber.slice(-4), // Only use last 4 digits for security
      amount,
      reference: paymentRef,
      description: `Zimbabwe eID Application Payment - ${applicationId}`,
    });

    if (bankCardResponse.success) {
      // Record payment in database
      await sql`
        INSERT INTO payments (
          id, user_id, application_id, amount, currency, method, 
          reference, card_last_four, status, created_at, updated_at
        ) VALUES (
          ${crypto.randomUUID()},
          ${payload.userId},
          ${applicationId},
          ${amount},
          'USD',
          'bankcard',
          ${paymentRef},
          ${cardNumber.slice(-4)},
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
        message: 'Payment successful! Your card has been charged.',
        transactionId: bankCardResponse.transactionId,
        cardLastFour: cardNumber.slice(-4),
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          error: bankCardResponse.error || 'Payment failed',
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Bank card payment error:', error);
    return NextResponse.json(
      { error: 'Payment processing failed' },
      { status: 500 }
    );
  }
}

// Simulate bank card payment (replace with actual payment gateway integration)
async function simulateBankCardPayment(paymentData: {
  cardNumber: string;
  amount: number;
  reference: string;
  description: string;
}) {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 3000));

  // Simulate success/failure (85% success rate for cards)
  const isSuccess = Math.random() > 0.15;

  if (isSuccess) {
    return {
      success: true,
      transactionId: `BC${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      message: 'Payment authorized and processed successfully',
    };
  } else {
    // Simulate common card payment failures
    const failureReasons = [
      'Insufficient funds',
      'Card declined by issuer',
      'Invalid card details',
      'Card expired',
      'Daily transaction limit exceeded',
    ];

    const randomReason =
      failureReasons[Math.floor(Math.random() * failureReasons.length)];

    return {
      success: false,
      error: randomReason,
    };
  }
}
