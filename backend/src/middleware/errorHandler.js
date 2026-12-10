import { AppError } from '../utils/AppError.js';
import { sendError } from '../utils/response.js';

export function notFoundHandler(req, res) {
  return sendError(res, 404, `Route ${req.method} ${req.originalUrl} not found`, 'NOT_FOUND');
}

export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.errorCode);
  }

  // PostgreSQL unique constraint violation
  if (err && err.code === '23505') {
    return sendError(res, 409, 'Resource already exists', 'CONFLICT');
  }

  // PostgreSQL invalid UUID syntax
  if (err && err.code === '22P02') {
    return sendError(res, 400, 'Invalid identifier format', 'INVALID_ID');
  }

  if (err && err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'Invalid JSON payload', 'INVALID_JSON');
  }

  console.error('Unhandled error:', err.message);
  return sendError(res, 500, 'An unexpected error occurred', 'INTERNAL_SERVER_ERROR');
}
