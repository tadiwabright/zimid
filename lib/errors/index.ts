// Custom error classes for better error handling

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  public readonly field?: string;

  constructor(message: string, field?: string) {
    super(message, 400);
    this.field = field;
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(message, 401);
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Access denied') {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = 'Resource') {
    super(`${resource} not found`, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Resource already exists') {
    super(message, 409);
  }
}

export class DatabaseError extends AppError {
  constructor(message: string = 'Database operation failed') {
    super(message, 500);
  }
}

export class ExternalServiceError extends AppError {
  public readonly service: string;

  constructor(service: string, message: string = 'External service error') {
    super(`${service}: ${message}`, 502);
    this.service = service;
  }
}

export class PaymentError extends AppError {
  public readonly paymentMethod?: string;
  public readonly paymentId?: string;

  constructor(
    message: string = 'Payment processing failed',
    paymentMethod?: string,
    paymentId?: string
  ) {
    super(message, 402);
    this.paymentMethod = paymentMethod;
    this.paymentId = paymentId;
  }
}

export class OCRError extends AppError {
  public readonly documentType?: string;

  constructor(message: string = 'OCR processing failed', documentType?: string) {
    super(message, 422);
    this.documentType = documentType;
  }
}

// Error handler utility functions
export const isOperationalError = (error: Error): boolean => {
  if (error instanceof AppError) {
    return error.isOperational;
  }
  return false;
};

export const formatErrorMessage = (error: Error): string => {
  if (error instanceof ValidationError) {
    return error.field ? `${error.field}: ${error.message}` : error.message;
  }
  return error.message;
};

export const getErrorStatusCode = (error: Error): number => {
  if (error instanceof AppError) {
    return error.statusCode;
  }
  return 500;
};

// Error response formatter for API routes
export interface ErrorResponse {
  success: false;
  error: {
    message: string;
    code: string;
    statusCode: number;
    field?: string;
    details?: Record<string, unknown>;
  };
}

export const formatErrorResponse = (error: Error): ErrorResponse => {
  if (error instanceof ValidationError) {
    return {
      success: false,
      error: {
        message: error.message,
        code: 'VALIDATION_ERROR',
        statusCode: error.statusCode,
        field: error.field,
      },
    };
  }

  if (error instanceof AuthenticationError) {
    return {
      success: false,
      error: {
        message: error.message,
        code: 'AUTHENTICATION_ERROR',
        statusCode: error.statusCode,
      },
    };
  }

  if (error instanceof AuthorizationError) {
    return {
      success: false,
      error: {
        message: error.message,
        code: 'AUTHORIZATION_ERROR',
        statusCode: error.statusCode,
      },
    };
  }

  if (error instanceof NotFoundError) {
    return {
      success: false,
      error: {
        message: error.message,
        code: 'NOT_FOUND_ERROR',
        statusCode: error.statusCode,
      },
    };
  }

  if (error instanceof ConflictError) {
    return {
      success: false,
      error: {
        message: error.message,
        code: 'CONFLICT_ERROR',
        statusCode: error.statusCode,
      },
    };
  }

  if (error instanceof PaymentError) {
    return {
      success: false,
      error: {
        message: error.message,
        code: 'PAYMENT_ERROR',
        statusCode: error.statusCode,
        details: {
          paymentMethod: error.paymentMethod,
          paymentId: error.paymentId,
        },
      },
    };
  }

  if (error instanceof OCRError) {
    return {
      success: false,
      error: {
        message: error.message,
        code: 'OCR_ERROR',
        statusCode: error.statusCode,
        details: {
          documentType: error.documentType,
        },
      },
    };
  }

  if (error instanceof AppError) {
    return {
      success: false,
      error: {
        message: error.message,
        code: 'APPLICATION_ERROR',
        statusCode: error.statusCode,
      },
    };
  }

  // Generic error fallback
  return {
    success: false,
    error: {
      message: 'An unexpected error occurred',
      code: 'INTERNAL_SERVER_ERROR',
      statusCode: 500,
    },
  };
};
