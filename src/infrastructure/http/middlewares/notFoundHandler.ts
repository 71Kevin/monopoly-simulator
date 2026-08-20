import type { NextFunction, Request, Response } from 'express';
import { NotFoundError } from '../../../shared/errors/AppError';

/** Catches any request that didn't match a route and turns it into a 404. */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new NotFoundError(`Route not found: ${req.method} ${req.originalUrl}`));
}
