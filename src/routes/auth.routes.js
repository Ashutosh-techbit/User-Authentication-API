import { Router } from 'express';
import {
  registerController,
  loginController,
  refreshTokenController,
  logoutController,
  changePasswordController,
  forgotPasswordController,
  resetPasswordController,
  verifyEmailController,
  resendVerificationEmailController,
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import handleValidationErrors from '../middleware/validation.middleware.js';
import {
  validateRegister,
  validateLogin,
  validateChangePassword,
  validateForgotPassword,
  validateResetPassword,
  validateVerifyEmail,
} from '../validators/auth.validator.js';

const router = Router();

/**
 * POST /api/v1/auth/register
 * Register a new user
 */
router.post('/register', authRateLimiter, validateRegister, handleValidationErrors, registerController);

/**
 * POST /api/v1/auth/login
 * Login user
 */
router.post('/login', authRateLimiter, validateLogin, handleValidationErrors, loginController);

/**
 * POST /api/v1/auth/refresh-token
 * Refresh access token
 */
router.post('/refresh-token', refreshTokenController);

/**
 * POST /api/v1/auth/logout
 * Logout user
 */
router.post('/logout', authenticate, logoutController);

/**
 * POST /api/v1/auth/change-password
 * Change user password
 */
router.post(
  '/change-password',
  authenticate,
  validateChangePassword,
  handleValidationErrors,
  changePasswordController
);

/**
 * POST /api/v1/auth/forgot-password
 * Request password reset
 */
router.post(
  '/forgot-password',
  validateForgotPassword,
  handleValidationErrors,
  forgotPasswordController
);

/**
 * POST /api/v1/auth/reset-password/:token
 * Reset password with token
 */
router.post(
  '/reset-password/:token',
  validateResetPassword,
  handleValidationErrors,
  resetPasswordController
);

/**
 * POST /api/v1/auth/verify-email
 * Verify email with token
 */
router.post('/verify-email', validateVerifyEmail, handleValidationErrors, verifyEmailController);

/**
 * POST /api/v1/auth/resend-verification-email
 * Resend verification email
 */
router.post('/resend-verification-email', authenticate, resendVerificationEmailController);

export default router;
