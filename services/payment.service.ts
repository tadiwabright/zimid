import type { 
  ApiResponse, 
  PaymentRequest, 
  PaymentResponse 
} from '@/types/api';
import type { Payment } from '@/types/database';

export class PaymentService {
  private static baseUrl = '/api/payments';

  static async processCardPayment(data: PaymentRequest): Promise<ApiResponse<PaymentResponse>> {
    const response = await fetch(`${this.baseUrl}/bankcard`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    return response.json();
  }

  static async processEcoCashPayment(data: PaymentRequest): Promise<ApiResponse<PaymentResponse>> {
    const response = await fetch(`${this.baseUrl}/ecocash`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    return response.json();
  }

  static async processInnBucksPayment(data: PaymentRequest): Promise<ApiResponse<PaymentResponse>> {
    const response = await fetch(`${this.baseUrl}/innbucks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    return response.json();
  }

  static async getPaymentStatus(paymentId: string): Promise<ApiResponse<Payment>> {
    const response = await fetch(`${this.baseUrl}/${paymentId}/status`);
    return response.json();
  }

  static async getUserPayments(): Promise<ApiResponse<Payment[]>> {
    const response = await fetch(`${this.baseUrl}/user`);
    return response.json();
  }

  static async verifyPayment(reference: string): Promise<ApiResponse<Payment>> {
    const response = await fetch(`${this.baseUrl}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reference }),
    });

    return response.json();
  }

  static async refundPayment(paymentId: string, reason: string): Promise<ApiResponse<void>> {
    const response = await fetch(`${this.baseUrl}/${paymentId}/refund`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });

    return response.json();
  }

  static getPaymentFees() {
    return {
      'first-time': 0,
      'renewal': 10,
      'replacement': 10,
    };
  }
}
