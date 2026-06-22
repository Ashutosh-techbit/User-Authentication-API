import ApiError from '../utils/ApiError.js';
import AuthRepository from '../repositories/auth.repository.js';
import { logger } from '../utils/logger.js';

export class UserService {
  static async getUserProfile(userId) {
    const user = await AuthRepository.findUserById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    logger.info('User profile retrieved', { userId });

    return user;
  }

  static async getUserByUuid(uuid) {
    const user = await AuthRepository.findUserByUuid(uuid);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    logger.info('User retrieved by UUID', { uuid });

    return user;
  }

  static async updateProfile(userId, updateData) {
    const user = await AuthRepository.findUserById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const allowedUpdates = ['fullName'];
    const sanitizedData = {};

    allowedUpdates.forEach((field) => {
      if (field in updateData) {
        sanitizedData[field] = updateData[field];
      }
    });

    const updatedUser = await AuthRepository.updateUser(userId, sanitizedData);

    logger.info('User profile updated', { userId });

    return updatedUser;
  }

  static async deleteAccount(userId) {
    const user = await AuthRepository.findUserById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    // Soft delete by marking inactive
    await AuthRepository.updateUser(userId, { isActive: false });

    logger.info('User account deleted', { userId });

    return { message: 'Account deleted successfully' };
  }
}

export default UserService;
