// An error with an HTTP status code. Anything thrown as AppError is sent to the client as-is.
export class AppError extends Error {
  constructor(message, statusCode = 500, details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }
}
