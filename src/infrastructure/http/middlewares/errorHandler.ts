import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../../shared/errors/AppError';
import logger from '../../logging/logger';

interface ErrorResponseBody {
  readonly error: {
    readonly message: string;
    readonly details?: readonly string[];
  };
}

/**
 * Centralized error handler. Every error - whether thrown synchronously,
 * from a rejected promise (Express 5 forwards these automatically), or
 * passed to `next(err)` - ends up here exactly once.
 *
 * Known, anticipated errors (`AppError`, request validation errors) are
 * reported to the client with their real message. Anything else is treated
 * as a bug: it is logged with its full stack trace but reported to the
 * client as a generic 500, so internal details never leak in a response.
 */
// Express only recognizes error-handling middleware when it declares all
// four parameters, so `_next` must stay even though it is never called.
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ZodError) {
    const body: ErrorResponseBody = {
      error: {
        message: 'Request validation failed.',
        details: err.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`),
      },
    };
    res.status(400).json(body);
    return;
  }

  if (err instanceof AppError) {
    res
      .status(err.statusCode)
      .json({ error: { message: err.message } } satisfies ErrorResponseBody);
    return;
  }

  const error = err instanceof Error ? err : new Error('Unknown error');
  logger.error(
    `Unhandled error on ${req.method} ${req.originalUrl}: ${error.stack ?? error.message}`
  );
  res
    .status(500)
    .json({ error: { message: 'Internal server error.' } } satisfies ErrorResponseBody);
}
