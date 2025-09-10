// Professional logging system

export interface LogEntry {
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  timestamp: string;
  userId?: string;
  requestId?: string;
  metadata?: Record<string, unknown>;
}

class Logger {
  private static instance: Logger;
  private isDevelopment: boolean;

  private constructor() {
    this.isDevelopment = process.env.NODE_ENV === 'development';
  }

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  private formatLog(entry: LogEntry): string {
    const { level, message, timestamp, userId, requestId, metadata } = entry;
    const prefix = `[${timestamp}] ${level.toUpperCase()}`;
    const userInfo = userId ? ` [User: ${userId}]` : '';
    const reqInfo = requestId ? ` [Req: ${requestId}]` : '';
    const metaInfo = metadata ? ` ${JSON.stringify(metadata)}` : '';
    
    return `${prefix}${userInfo}${reqInfo}: ${message}${metaInfo}`;
  }

  private createLogEntry(
    level: LogEntry['level'],
    message: string,
    userId?: string,
    requestId?: string,
    metadata?: Record<string, unknown>
  ): LogEntry {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      userId,
      requestId,
      metadata,
    };
  }

  debug(
    message: string,
    userId?: string,
    requestId?: string,
    metadata?: Record<string, unknown>
  ): void {
    if (this.isDevelopment) {
      const entry = this.createLogEntry('debug', message, userId, requestId, metadata);
      console.debug(this.formatLog(entry));
    }
  }

  info(
    message: string,
    userId?: string,
    requestId?: string,
    metadata?: Record<string, unknown>
  ): void {
    const entry = this.createLogEntry('info', message, userId, requestId, metadata);
    console.info(this.formatLog(entry));
  }

  warn(
    message: string,
    userId?: string,
    requestId?: string,
    metadata?: Record<string, unknown>
  ): void {
    const entry = this.createLogEntry('warn', message, userId, requestId, metadata);
    console.warn(this.formatLog(entry));
  }

  error(
    message: string,
    error?: Error,
    userId?: string,
    requestId?: string,
    metadata?: Record<string, unknown>
  ): void {
    const errorMetadata = error ? {
      ...metadata,
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
      },
    } : metadata;

    const entry = this.createLogEntry('error', message, userId, requestId, errorMetadata);
    console.error(this.formatLog(entry));
  }

  // Audit logging for sensitive operations
  audit(
    action: string,
    userId: string,
    resource: string,
    details?: Record<string, unknown>
  ): void {
    const entry = this.createLogEntry('info', `AUDIT: ${action} on ${resource}`, userId, undefined, {
      action,
      resource,
      ...details,
    });
    console.info(this.formatLog(entry));
  }

  // Security logging
  security(
    event: string,
    userId?: string,
    ipAddress?: string,
    userAgent?: string,
    details?: Record<string, unknown>
  ): void {
    const entry = this.createLogEntry('warn', `SECURITY: ${event}`, userId, undefined, {
      event,
      ipAddress,
      userAgent,
      ...details,
    });
    console.warn(this.formatLog(entry));
  }

  // Performance logging
  performance(
    operation: string,
    duration: number,
    userId?: string,
    requestId?: string,
    details?: Record<string, unknown>
  ): void {
    const entry = this.createLogEntry('info', `PERFORMANCE: ${operation} took ${duration}ms`, userId, requestId, {
      operation,
      duration,
      ...details,
    });
    console.info(this.formatLog(entry));
  }
}

// Export singleton instance
export const logger = Logger.getInstance();

// Utility functions for common logging patterns
export const logApiRequest = (
  method: string,
  url: string,
  userId?: string,
  requestId?: string
): void => {
  logger.info(`API ${method} ${url}`, userId, requestId);
};

export const logApiResponse = (
  method: string,
  url: string,
  statusCode: number,
  duration: number,
  userId?: string,
  requestId?: string
): void => {
  logger.info(
    `API ${method} ${url} - ${statusCode} (${duration}ms)`,
    userId,
    requestId
  );
};

export const logDatabaseQuery = (
  query: string,
  duration: number,
  userId?: string,
  requestId?: string
): void => {
  logger.debug(`Database query executed in ${duration}ms`, userId, requestId, {
    query: query.substring(0, 100) + (query.length > 100 ? '...' : ''),
  });
};

export const logAuthEvent = (
  event: 'login' | 'logout' | 'register' | 'password_reset',
  userId?: string,
  email?: string,
  ipAddress?: string
): void => {
  logger.audit(`User ${event}`, userId || 'unknown', 'auth', {
    event,
    email,
    ipAddress,
  });
};

export const logPaymentEvent = (
  event: 'initiated' | 'completed' | 'failed',
  paymentId: string,
  userId: string,
  amount: number,
  method: string
): void => {
  logger.audit(`Payment ${event}`, userId, 'payment', {
    event,
    paymentId,
    amount,
    method,
  });
};

export const logApplicationEvent = (
  event: 'created' | 'updated' | 'approved' | 'rejected',
  applicationId: string,
  userId: string,
  staffId?: string
): void => {
  logger.audit(`Application ${event}`, userId, 'application', {
    event,
    applicationId,
    staffId,
  });
};
