import { db } from '@/lib/db';
import {
  ApplicationInput,
  UpdateApplicationStatusInput,
  validateAge,
  validateZimbabweId,
} from '@/lib/validations';
import { Logger } from '@/lib/logger';
import { NotificationService } from './notification.service';
import { PaymentService } from './payment.service';
import { ApplicationError, ValidationError } from '@/lib/errors';

export interface Application {
  id: string;
  userId: string;
  type: 'first-time' | 'renewal' | 'replacement';
  status:
    | 'draft'
    | 'pending'
    | 'under-review'
    | 'approved'
    | 'rejected'
    | 'completed';
  personalInfo: Record<string, any>;
  documents: Array<{
    id: string;
    type: string;
    filename: string;
    verified: boolean;
    ocrData?: Record<string, any>;
  }>;
  paymentStatus: 'pending' | 'completed' | 'failed';
  paymentAmount: number;
  selectedOffice: string;
  submittedAt?: Date;
  updatedAt: Date;
  createdAt: Date;
  notes?: string;
}

export interface ApplicationFilters {
  status?: string;
  type?: string;
  dateFrom?: Date;
  dateTo?: Date;
  userId?: string;
  officeId?: string;
}

export class ApplicationService {
  private static instance: ApplicationService;
  private logger = Logger.getInstance();
  private notificationService = NotificationService.getInstance();
  private paymentService = PaymentService.getInstance();

  private constructor() {}

  static getInstance(): ApplicationService {
    if (!ApplicationService.instance) {
      ApplicationService.instance = new ApplicationService();
    }
    return ApplicationService.instance;
  }

  async createApplication(
    userId: string,
    data: ApplicationInput
  ): Promise<Application> {
    this.logger.info('Creating new application', { userId, type: data.type });

    try {
      // Validate age requirement
      if (!validateAge(data.personalInfo.dateOfBirth)) {
        throw new ValidationError('Applicant must be at least 16 years old');
      }

      // Calculate payment amount based on type
      const paymentAmount = this.calculatePaymentAmount(data.type);

      const applicationId = crypto.randomUUID();

      const application = await db.query(
        `INSERT INTO applications (
          id, user_id, type, status, personal_info, selected_office, 
          payment_status, payment_amount, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
        RETURNING *`,
        [
          applicationId,
          userId,
          data.type,
          'draft',
          JSON.stringify(data.personalInfo),
          data.selectedOffice,
          'pending',
          paymentAmount,
        ]
      );

      this.logger.info('Application created successfully', {
        applicationId,
        userId,
        type: data.type,
      });

      return this.mapApplicationFromDb(application.rows[0]);
    } catch (error) {
      this.logger.error('Failed to create application', {
        error: error.message,
        userId,
        type: data.type,
      });
      throw new ApplicationError('Failed to create application');
    }
  }

  async getApplicationById(
    id: string,
    userId?: string
  ): Promise<Application | null> {
    this.logger.debug('Fetching application by ID', { id, userId });

    try {
      let query = 'SELECT * FROM applications WHERE id = $1';
      const params = [id];

      if (userId) {
        query += ' AND user_id = $2';
        params.push(userId);
      }

      const result = await db.query(query, params);

      if (result.rows.length === 0) {
        return null;
      }

      const application = this.mapApplicationFromDb(result.rows[0]);

      // Fetch associated documents
      const documentsResult = await db.query(
        'SELECT * FROM documents WHERE application_id = $1',
        [id]
      );

      application.documents = documentsResult.rows.map(this.mapDocumentFromDb);

      return application;
    } catch (error) {
      this.logger.error('Failed to fetch application', {
        error: error.message,
        id,
      });
      throw new ApplicationError('Failed to fetch application');
    }
  }

  async getApplications(
    filters: ApplicationFilters = {},
    page = 1,
    limit = 10
  ): Promise<{ applications: Application[]; total: number; pages: number }> {
    this.logger.debug('Fetching applications with filters', {
      filters,
      page,
      limit,
    });

    try {
      let whereClause = 'WHERE 1=1';
      const params: any[] = [];
      let paramCount = 0;

      // Build dynamic WHERE clause
      if (filters.status) {
        paramCount++;
        whereClause += ` AND status = $${paramCount}`;
        params.push(filters.status);
      }

      if (filters.type) {
        paramCount++;
        whereClause += ` AND type = $${paramCount}`;
        params.push(filters.type);
      }

      if (filters.userId) {
        paramCount++;
        whereClause += ` AND user_id = $${paramCount}`;
        params.push(filters.userId);
      }

      if (filters.dateFrom) {
        paramCount++;
        whereClause += ` AND created_at >= $${paramCount}`;
        params.push(filters.dateFrom);
      }

      if (filters.dateTo) {
        paramCount++;
        whereClause += ` AND created_at <= $${paramCount}`;
        params.push(filters.dateTo);
      }

      // Count total records
      const countQuery = `SELECT COUNT(*) FROM applications ${whereClause}`;
      const countResult = await db.query(countQuery, params);
      const total = parseInt(countResult.rows[0].count);

      // Fetch paginated results
      const offset = (page - 1) * limit;
      paramCount++;
      const limitParam = paramCount;
      paramCount++;
      const offsetParam = paramCount;

      const query = `
        SELECT * FROM applications 
        ${whereClause} 
        ORDER BY created_at DESC 
        LIMIT $${limitParam} OFFSET $${offsetParam}
      `;

      params.push(limit, offset);
      const result = await db.query(query, params);

      const applications = result.rows.map(this.mapApplicationFromDb);
      const pages = Math.ceil(total / limit);

      return { applications, total, pages };
    } catch (error) {
      this.logger.error('Failed to fetch applications', {
        error: error.message,
        filters,
      });
      throw new ApplicationError('Failed to fetch applications');
    }
  }

  async updateApplicationStatus(
    data: UpdateApplicationStatusInput
  ): Promise<Application> {
    this.logger.info('Updating application status', {
      applicationId: data.id,
      status: data.status,
      staffId: data.staffId,
    });

    try {
      const result = await db.query(
        `UPDATE applications 
         SET status = $1, notes = $2, updated_at = NOW(), updated_by = $3
         WHERE id = $4 
         RETURNING *`,
        [data.status, data.notes, data.staffId, data.id]
      );

      if (result.rows.length === 0) {
        throw new ApplicationError('Application not found');
      }

      const application = this.mapApplicationFromDb(result.rows[0]);

      // Send notification to applicant
      await this.notificationService.sendApplicationStatusUpdate(
        application.userId,
        application.id,
        data.status
      );

      this.logger.info('Application status updated successfully', {
        applicationId: data.id,
        status: data.status,
      });

      return application;
    } catch (error) {
      this.logger.error('Failed to update application status', {
        error: error.message,
        applicationId: data.id,
      });
      throw new ApplicationError('Failed to update application status');
    }
  }

  async submitApplication(
    applicationId: string,
    userId: string
  ): Promise<Application> {
    this.logger.info('Submitting application', { applicationId, userId });

    try {
      // Validate application is complete
      const application = await this.getApplicationById(applicationId, userId);
      if (!application) {
        throw new ApplicationError('Application not found');
      }

      if (application.status !== 'draft') {
        throw new ValidationError('Application has already been submitted');
      }

      // Check if payment is required and completed
      if (
        application.paymentAmount > 0 &&
        application.paymentStatus !== 'completed'
      ) {
        throw new ValidationError(
          'Payment must be completed before submission'
        );
      }

      // Update status to pending
      const result = await db.query(
        `UPDATE applications 
         SET status = 'pending', submitted_at = NOW(), updated_at = NOW()
         WHERE id = $1 AND user_id = $2
         RETURNING *`,
        [applicationId, userId]
      );

      const updatedApplication = this.mapApplicationFromDb(result.rows[0]);

      // Send confirmation notification
      await this.notificationService.sendApplicationSubmitted(
        userId,
        applicationId
      );

      this.logger.info('Application submitted successfully', {
        applicationId,
        userId,
      });

      return updatedApplication;
    } catch (error) {
      this.logger.error('Failed to submit application', {
        error: error.message,
        applicationId,
        userId,
      });
      throw error;
    }
  }

  async deleteApplication(
    applicationId: string,
    userId: string
  ): Promise<void> {
    this.logger.info('Deleting application', { applicationId, userId });

    try {
      const result = await db.query(
        'DELETE FROM applications WHERE id = $1 AND user_id = $2 AND status = $3',
        [applicationId, userId, 'draft']
      );

      if (result.rowCount === 0) {
        throw new ApplicationError(
          'Application not found or cannot be deleted'
        );
      }

      this.logger.info('Application deleted successfully', {
        applicationId,
        userId,
      });
    } catch (error) {
      this.logger.error('Failed to delete application', {
        error: error.message,
        applicationId,
        userId,
      });
      throw new ApplicationError('Failed to delete application');
    }
  }

  private calculatePaymentAmount(type: string): number {
    switch (type) {
      case 'first-time':
        return 0; // Free
      case 'renewal':
      case 'replacement':
        return 10; // $10 USD
      default:
        return 0;
    }
  }

  private mapApplicationFromDb(row: any): Application {
    return {
      id: row.id,
      userId: row.user_id,
      type: row.type,
      status: row.status,
      personalInfo: JSON.parse(row.personal_info || '{}'),
      documents: [], // Will be populated separately
      paymentStatus: row.payment_status,
      paymentAmount: parseFloat(row.payment_amount || '0'),
      selectedOffice: row.selected_office,
      submittedAt: row.submitted_at,
      updatedAt: row.updated_at,
      createdAt: row.created_at,
      notes: row.notes,
    };
  }

  private mapDocumentFromDb(row: any) {
    return {
      id: row.id,
      type: row.document_type,
      filename: row.filename,
      verified: row.verified,
      ocrData: JSON.parse(row.ocr_data || '{}'),
    };
  }
}

export default ApplicationService.getInstance();
