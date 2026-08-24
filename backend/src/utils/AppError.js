/**
 * A known, expected application error with an HTTP status code attached.
 * Thrown deliberately from controllers/services; the central error
 * middleware treats these as "safe to show the client" as opposed to
 * unexpected exceptions, which get a generic message instead.
 */
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
