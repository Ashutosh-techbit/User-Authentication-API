import rateLimit from 'express-rate-limit';
import { logger } from '../utils/logger.js';

export const authRateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 5,
  message: 'Too many authentication attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    if (process.env.NODE_ENV === 'test') {
      return true;
    }
    return false;
  },
  handler: (_req, res) => {
    logger.warn('Rate limit exceeded for authentication');
    res.status(429).json({
      success: false,
      statusCode: 429,
      message: 'Too many requests, please try again later',
      errors: [],
      data: null,
    });
  },
});

export const generalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

export default { authRateLimiter, generalRateLimiter };
