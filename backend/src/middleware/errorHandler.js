// Global error handling middleware
const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  logger.error('request_failed', err, {
    requestId: req.requestId || null,
    method: req.method,
    path: req.originalUrl || req.url,
  });

  const sendError = (statusCode, message, code = 'INTERNAL_SERVER_ERROR', details = null) =>
    res.status(statusCode).json({
      success: false,
      code,
      message,
      requestId: req.requestId || null,
      ...(details ? { details } : {}),
    });

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    return sendError(400, `Invalid ID format: ${err.message}`, 'INVALID_ID');
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return sendError(400, `${field} already exists`, 'DUPLICATE_KEY');
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors)
      .map((val) => val.message)
      .filter(Boolean);
    return sendError(400, details.join(', '), 'VALIDATION_ERROR', details);
  }

  // Default error
  return sendError(
    err.statusCode || 500,
    err.message || 'Server Error',
    err.code || 'INTERNAL_SERVER_ERROR',
    err.details || null
  );
};

module.exports = errorHandler;
