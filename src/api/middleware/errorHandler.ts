import { Request, Response, NextFunction } from 'express';
import { ApiErrorResponse } from '../../types/api';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  console.error('[Error]', err.message);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  const statusCode = (err as Error & { statusCode?: number }).statusCode ?? 500;

  const response: ApiErrorResponse = {
    success: false,
    error: err.message || '服务器内部错误',
  };

  res.status(statusCode).json(response);
}
