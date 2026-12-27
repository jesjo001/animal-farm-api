import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors';
import logger from '../config/logger';

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let statusCode = 500;
  let message = 'Internal Server Error';

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
  } else if (error instanceof ZodError) {
    statusCode = 400;
    message = `Validation failed: ${error.errors
      .map((issue) => `${issue.path.join('.') || 'body'}: ${issue.message}`)
      .join(', ')}`;
  } else if ((error as any)?.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys((error as any).keyPattern ?? {})[0];
    message =
      duplicateField === 'sku'
        ? 'A product with this SKU already exists'
        : 'A record with these details already exists';
  }

  // Log error
  logger.error({
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userId: req.user?.id,
    tenantId: req.tenantId,
  });

  res.status(statusCode).json({
    success: false,
    error: {
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
    },
  });
};

export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  const error = new AppError(`Route ${req.originalUrl} not found`, 404);
  next(error);
};