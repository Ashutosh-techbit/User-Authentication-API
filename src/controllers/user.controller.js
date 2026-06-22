import { sendSuccessResponse } from '../utils/ApiResponse.js';
import UserService from '../services/user.service.js';
import { logger } from '../utils/logger.js';

export const getProfileController = async (req, res, next) => {
  try {
    const userId = req.user?.id;

    const user = await UserService.getUserProfile(userId);

    logger.info('User profile response sent', { userId });

    return res.status(200).json(sendSuccessResponse(200, 'Profile retrieved successfully', user));
  } catch (error) {
    next(error);
  }
};

export const getUserByUuidController = async (req, res, next) => {
  try {
    const { uuid } = req.params;

    const user = await UserService.getUserByUuid(uuid);

    logger.info('User by UUID response sent', { uuid });

    return res.status(200).json(sendSuccessResponse(200, 'User retrieved successfully', user));
  } catch (error) {
    next(error);
  }
};

export const updateProfileController = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const updateData = req.body;

    const user = await UserService.updateProfile(userId, updateData);

    logger.info('Profile updated response sent', { userId });

    return res.status(200).json(sendSuccessResponse(200, 'Profile updated successfully', user));
  } catch (error) {
    next(error);
  }
};

export const deleteAccountController = async (req, res, next) => {
  try {
    const userId = req.user?.id;

    const result = await UserService.deleteAccount(userId);

    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    logger.info('Account deleted response sent', { userId });

    return res.status(200).json(sendSuccessResponse(200, result.message, null));
  } catch (error) {
    next(error);
  }
};

export default {
  getProfileController,
  getUserByUuidController,
  updateProfileController,
  deleteAccountController,
};
