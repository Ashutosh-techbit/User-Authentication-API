import { verifyAccessToken } from '../utils/jwt.js';
import ApiError from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

export const authenticate = async (req, _res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1] || req.cookies?.accessToken;

    if (!token) {
      throw new ApiError(401, 'No token provided');
    }

    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    logger.warn('Authentication failed', { error: error.message });
    next(new ApiError(401, error.message || 'Unauthorized'));
  }
};

export const authorize = (...allowedRoles) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'User not authenticated'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      logger.warn('Authorization failed', { userId: req.user.id, role: req.user.role });
      return next(new ApiError(403, 'Insufficient permissions'));
    }

    next();
  };
};

export default { authenticate, authorize };
