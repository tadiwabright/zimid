import type {
  ApiResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
} from '@/types/api';
import type { User } from '@/types/database';

export class AuthService {
  private static baseUrl = '/api/auth';

  static async login(
    credentials: LoginRequest
  ): Promise<ApiResponse<LoginResponse>> {
    const endpoint =
      credentials.type === 'staff'
        ? `${this.baseUrl}/staff/login`
        : `${this.baseUrl}/login`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    return response.json();
  }

  static async register(userData: RegisterRequest): Promise<ApiResponse<User>> {
    try {
      console.log('🔄 AuthService.register called with:', {
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        hasPhoneNumber: !!userData.phoneNumber,
      });

      const response = await fetch(`${this.baseUrl}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      console.log('📡 Register API response status:', response.status);

      const data = await response.json();
      console.log('📋 Register API response data:', data);

      // Check if the response was successful
      if (response.ok) {
        return {
          success: true,
          data: data.user,
        };
      } else {
        return {
          success: false,
          error: data.error || 'Registration failed',
        };
      }
    } catch (error) {
      console.error('❌ AuthService.register network error:', error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  }

  static async logout(): Promise<ApiResponse<void>> {
    const response = await fetch(`${this.baseUrl}/logout`, {
      method: 'POST',
    });

    return response.json();
  }

  static async getCurrentUser(): Promise<ApiResponse<User>> {
    const response = await fetch(`${this.baseUrl}/me`);
    return response.json();
  }

  static async sendOTP(email: string): Promise<ApiResponse<void>> {
    const response = await fetch(`${this.baseUrl}/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    return response.json();
  }

  static async verifyOTP(
    email: string,
    otp: string
  ): Promise<ApiResponse<void>> {
    const response = await fetch(`${this.baseUrl}/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });

    return response.json();
  }

  static async forgotPassword(email: string): Promise<ApiResponse<void>> {
    const response = await fetch(`${this.baseUrl}/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    return response.json();
  }

  static async resetPassword(
    token: string,
    newPassword: string
  ): Promise<ApiResponse<void>> {
    const response = await fetch(`${this.baseUrl}/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword }),
    });

    return response.json();
  }
}
