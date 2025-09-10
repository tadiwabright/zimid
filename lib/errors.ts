// Custom error classes for better error handling
export class ApplicationError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = 'APPLICATION_ERROR', statusCode = 500) {
    super(message);
    this.name = 'ApplicationError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class ValidationError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = 'VALIDATION_ERROR', statusCode = 400) {
    super(message);
    this.name = 'ValidationError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class AuthenticationError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = 'AUTH_ERROR', statusCode = 401) {
    super(message);
    this.name = 'AuthenticationError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class AuthorizationError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = 'AUTHORIZATION_ERROR', statusCode = 403) {
    super(message);
    this.name = 'AuthorizationError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class NotFoundError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = 'NOT_FOUND', statusCode = 404) {
    super(message);
    this.name = 'NotFoundError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class PaymentError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = 'PAYMENT_ERROR', statusCode = 402) {
    super(message);
    this.name = 'PaymentError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class OCRError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = 'OCR_ERROR', statusCode = 422) {
    super(message);
    this.name = 'OCRError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

// Type guard to check if error is one of our custom errors
export const isCustomError = (error: unknown): error is ApplicationError => {
  return error instanceof ApplicationError;
};
