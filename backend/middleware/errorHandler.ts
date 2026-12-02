import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { logger } from '../utils/logger.ts';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: err.issues[0]?.message || 'Validation failed.',
      details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
    return;
  }

  const statusCode =
    typeof err === 'object' && err !== null && 'statusCode' in err
      ? Number((err as { statusCode: number }).statusCode)
      : 500;

  const message =
    err instanceof Error ? err.message : 'An unexpected server error occurred.';

  if (statusCode >= 500) {
    logger.error('Unhandled API error', err);
  }

  res.status(statusCode).json({
    error: statusCode >= 500 ? 'Internal server error.' : message,
  });
}
