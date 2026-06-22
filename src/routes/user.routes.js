import { Router } from 'express';
import {
  getProfileController,
  getUserByUuidController,
  updateProfileController,
  deleteAccountController,
} from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

/**
 * GET /api/v1/users/me
 * Get authenticated user profile
 */
router.get('/me', authenticate, getProfileController);

/**
 * GET /api/v1/users/:uuid
 * Get user by UUID
 */
router.get('/:uuid', getUserByUuidController);

/**
 * PUT /api/v1/users/me
 * Update user profile
 */
router.put('/me', authenticate, updateProfileController);

/**
 * DELETE /api/v1/users/me
 * Delete user account
 */
router.delete('/me', authenticate, deleteAccountController);

export default router;
