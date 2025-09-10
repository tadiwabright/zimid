import type { ApiResponse, CreateApplicationRequest, ApplicationStatusResponse } from '@/types/api';
import type { Application } from '@/types/database';

export class ApplicationService {
  private static baseUrl = '/api/applications';

  static async createApplication(data: CreateApplicationRequest): Promise<ApiResponse<{ id: string }>> {
    const formData = new FormData();
    
    // Append basic data
    formData.append('type', data.type);
    formData.append('selectedOffice', data.selectedOffice);
    
    // Append personal info
    Object.entries(data.personalInfo).forEach(([key, value]) => {
      if (value) formData.append(key, value);
    });

    const response = await fetch(this.baseUrl, {
      method: 'POST',
      body: formData,
    });

    return response.json();
  }

  static async getApplicationStatus(id: string): Promise<ApiResponse<ApplicationStatusResponse>> {
    const response = await fetch(`${this.baseUrl}/${id}/status`);
    return response.json();
  }

  static async getUserApplications(): Promise<ApiResponse<Application[]>> {
    const response = await fetch(`${this.baseUrl}/user`);
    return response.json();
  }

  static async updateApplicationStatus(
    id: string, 
    status: string, 
    notes?: string
  ): Promise<ApiResponse<void>> {
    const response = await fetch(`${this.baseUrl}/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, notes }),
    });
    
    return response.json();
  }

  static async getApplicationById(id: string): Promise<ApiResponse<Application>> {
    const response = await fetch(`${this.baseUrl}/${id}`);
    return response.json();
  }

  static async getAllApplications(params?: {
    status?: string;
    type?: string;
    office?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<Application[]>> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value) searchParams.append(key, value.toString());
      });
    }

    const response = await fetch(`${this.baseUrl}?${searchParams}`);
    return response.json();
  }
}
