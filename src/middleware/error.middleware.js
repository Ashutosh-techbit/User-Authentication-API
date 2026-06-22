import { logger } from '../utils/logger.js';
import { sendErrorResponse } from '../utils/ApiResponse.js';

export const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  const errors = err.errors || [];

  logger.error('Request error', {
    statusCode,
    message,
    errors,
    stack: err.stack,
  });

  return res.status(statusCode).json(sendErrorResponse(statusCode, message, errors));
};

export default errorHandler;
