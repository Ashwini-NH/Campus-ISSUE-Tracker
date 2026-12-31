import { AppError } from '../utils/AppError.js';

// Called for any unmatched route.
export function notFound(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

// The single place that turns errors into JSON. Unknown errors are logged and hidden from the client.
export function errorHandler(err, _req, res, _next) {
  let status = err.statusCode || 500;
  let message = err.message;
  const details = err.details;

  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON body';
  }
  if (err.code === 11000) {
    status = 409;
    message = 'A record with this value already exists';
  }
  if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid identifier';
  }
  if (status === 500) {
    console.error(err);
    message = 'Internal server error';
  }

  res.status(status).json({ success: false, error: { message, details } });
}
