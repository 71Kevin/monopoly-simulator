/**
 * Base class for errors that are anticipated and safe to expose (in a
 * sanitized form) to API clients, as opposed to unexpected programming
 * errors or bugs.
 *
 * `isOperational` lets the global error handler decide whether an error's
 * message can be trusted in a response, or whether it must be hidden behind
 * a generic message to avoid leaking internal details.
 */
export abstract class AppError extends Error {
  abstract readonly statusCode: number;
  readonly isOperational = true;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

/** The request failed validation (bad input from the client). */
export class ValidationError extends AppError {
  readonly statusCode = 400;
}

/** The requested resource/route does not exist. */
export class NotFoundError extends AppError {
  readonly statusCode = 404;
}
