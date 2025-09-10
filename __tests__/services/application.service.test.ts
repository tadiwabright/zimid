import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { ApplicationService } from '@/lib/services/application.service';
import { ValidationError, ApplicationError } from '@/lib/errors';

// Mock dependencies
jest.mock('@/lib/db');
jest.mock('@/lib/logger');
jest.mock('@/lib/services/notification.service');

describe('ApplicationService', () => {
  let applicationService: ApplicationService;

  beforeEach(() => {
    applicationService = ApplicationService.getInstance();
    jest.clearAllMocks();
  });

  describe('createApplication', () => {
    it('should create a new application successfully', async () => {
      const mockApplicationData = {
        type: 'first-time' as const,
        personalInfo: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          phoneNumber: '+263771234567',
          dateOfBirth: '1990-01-01',
          placeOfBirth: 'Harare',
          nationality: 'Zimbabwean',
          gender: 'male' as const,
          currentAddress: '123 Main Street, Harare',
          permanentAddress: '123 Main Street, Harare',
        },
        selectedOffice: 'harare-central',
      };

      // Mock successful database insertion
      const mockDbResult = {
        rows: [
          {
            id: 'test-application-id',
            user_id: 'test-user-id',
            type: 'first-time',
            status: 'draft',
            personal_info: JSON.stringify(mockApplicationData.personalInfo),
            selected_office: 'harare-central',
            payment_status: 'pending',
            payment_amount: '0',
            created_at: new Date(),
            updated_at: new Date(),
          },
        ],
      };

      const mockDb = require('@/lib/db');
      mockDb.db.query.mockResolvedValue(mockDbResult);

      const result = await applicationService.createApplication(
        'test-user-id',
        mockApplicationData
      );

      expect(result).toBeDefined();
      expect(result.type).toBe('first-time');
      expect(result.status).toBe('draft');
      expect(result.paymentAmount).toBe(0);
      expect(mockDb.db.query).toHaveBeenCalledTimes(1);
    });

    it('should throw ValidationError for underage applicant', async () => {
      const mockApplicationData = {
        type: 'first-time' as const,
        personalInfo: {
          firstName: 'Jane',
          lastName: 'Doe',
          email: 'jane.doe@example.com',
          phoneNumber: '+263771234567',
          dateOfBirth: '2010-01-01', // Too young
          placeOfBirth: 'Harare',
          nationality: 'Zimbabwean',
          gender: 'female' as const,
          currentAddress: '123 Main Street, Harare',
          permanentAddress: '123 Main Street, Harare',
        },
        selectedOffice: 'harare-central',
      };

      await expect(
        applicationService.createApplication(
          'test-user-id',
          mockApplicationData
        )
      ).rejects.toThrow(ValidationError);
    });

    it('should calculate correct payment amount for renewal', async () => {
      const mockApplicationData = {
        type: 'renewal' as const,
        personalInfo: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          phoneNumber: '+263771234567',
          dateOfBirth: '1990-01-01',
          placeOfBirth: 'Harare',
          nationality: 'Zimbabwean',
          gender: 'male' as const,
          currentAddress: '123 Main Street, Harare',
          permanentAddress: '123 Main Street, Harare',
        },
        selectedOffice: 'harare-central',
      };

      const mockDbResult = {
        rows: [
          {
            id: 'test-application-id',
            user_id: 'test-user-id',
            type: 'renewal',
            status: 'draft',
            personal_info: JSON.stringify(mockApplicationData.personalInfo),
            selected_office: 'harare-central',
            payment_status: 'pending',
            payment_amount: '10', // Should be $10 for renewal
            created_at: new Date(),
            updated_at: new Date(),
          },
        ],
      };

      const mockDb = require('@/lib/db');
      mockDb.db.query.mockResolvedValue(mockDbResult);

      const result = await applicationService.createApplication(
        'test-user-id',
        mockApplicationData
      );

      expect(result.paymentAmount).toBe(10);
    });
  });

  describe('getApplicationById', () => {
    it('should return application when found', async () => {
      const mockDbResult = {
        rows: [
          {
            id: 'test-application-id',
            user_id: 'test-user-id',
            type: 'first-time',
            status: 'pending',
            personal_info: '{"firstName":"John","lastName":"Doe"}',
            selected_office: 'harare-central',
            payment_status: 'completed',
            payment_amount: '0',
            created_at: new Date(),
            updated_at: new Date(),
          },
        ],
      };

      const mockDocumentsResult = { rows: [] };

      const mockDb = require('@/lib/db');
      mockDb.db.query
        .mockResolvedValueOnce(mockDbResult)
        .mockResolvedValueOnce(mockDocumentsResult);

      const result = await applicationService.getApplicationById(
        'test-application-id',
        'test-user-id'
      );

      expect(result).toBeDefined();
      expect(result!.id).toBe('test-application-id');
      expect(result!.documents).toEqual([]);
    });

    it('should return null when application not found', async () => {
      const mockDbResult = { rows: [] };

      const mockDb = require('@/lib/db');
      mockDb.db.query.mockResolvedValue(mockDbResult);

      const result = await applicationService.getApplicationById(
        'non-existent-id',
        'test-user-id'
      );

      expect(result).toBeNull();
    });
  });

  describe('submitApplication', () => {
    it('should submit application when payment is completed', async () => {
      const mockApplication = {
        id: 'test-application-id',
        userId: 'test-user-id',
        type: 'renewal',
        status: 'draft',
        paymentAmount: 10,
        paymentStatus: 'completed',
        personalInfo: {},
        documents: [],
        selectedOffice: 'harare-central',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock getApplicationById
      jest
        .spyOn(applicationService, 'getApplicationById')
        .mockResolvedValue(mockApplication);

      const mockDbResult = {
        rows: [
          {
            ...mockApplication,
            status: 'pending',
            submitted_at: new Date(),
          },
        ],
      };

      const mockDb = require('@/lib/db');
      mockDb.db.query.mockResolvedValue(mockDbResult);

      const result = await applicationService.submitApplication(
        'test-application-id',
        'test-user-id'
      );

      expect(result.status).toBe('pending');
    });

    it('should throw error when payment not completed for paid application', async () => {
      const mockApplication = {
        id: 'test-application-id',
        userId: 'test-user-id',
        type: 'renewal',
        status: 'draft',
        paymentAmount: 10,
        paymentStatus: 'pending', // Payment not completed
        personalInfo: {},
        documents: [],
        selectedOffice: 'harare-central',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest
        .spyOn(applicationService, 'getApplicationById')
        .mockResolvedValue(mockApplication);

      await expect(
        applicationService.submitApplication(
          'test-application-id',
          'test-user-id'
        )
      ).rejects.toThrow(ValidationError);
    });
  });

  describe('updateApplicationStatus', () => {
    it('should update application status successfully', async () => {
      const updateData = {
        id: 'test-application-id',
        status: 'approved' as const,
        notes: 'Application approved',
        staffId: 'test-staff-id',
      };

      const mockDbResult = {
        rows: [
          {
            id: 'test-application-id',
            user_id: 'test-user-id',
            type: 'first-time',
            status: 'approved',
            personal_info: '{}',
            selected_office: 'harare-central',
            payment_status: 'completed',
            payment_amount: '0',
            notes: 'Application approved',
            created_at: new Date(),
            updated_at: new Date(),
          },
        ],
      };

      const mockDb = require('@/lib/db');
      mockDb.db.query.mockResolvedValue(mockDbResult);

      const result =
        await applicationService.updateApplicationStatus(updateData);

      expect(result.status).toBe('approved');
      expect(result.notes).toBe('Application approved');
    });

    it('should throw error when application not found', async () => {
      const updateData = {
        id: 'non-existent-id',
        status: 'approved' as const,
        notes: 'Application approved',
        staffId: 'test-staff-id',
      };

      const mockDbResult = { rows: [] };

      const mockDb = require('@/lib/db');
      mockDb.db.query.mockResolvedValue(mockDbResult);

      await expect(
        applicationService.updateApplicationStatus(updateData)
      ).rejects.toThrow(ApplicationError);
    });
  });
});
