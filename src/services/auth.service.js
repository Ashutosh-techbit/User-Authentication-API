import { v4 as uuidv4 } from 'uuid';
import ApiError from '../utils/ApiError.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.js';
import { generateVerificationToken, generatePasswordResetToken, getTokenExpiry } from '../utils/tokenGenerator.js';
import AuthRepository from '../repositories/auth.repository.js';
import { logger } from '../utils/logger.js';

export class AuthService {
  static async register(fullName, email, password) {
    const existingUser = await AuthRepository.findUserByEmail(email);
    if (existingUser) {
      throw new ApiError(409, 'Email already registered');
    }

    const hashedPassword = await hashPassword(password);
    const verificationToken = generateVerificationToken();
    const verificationExpires = getTokenExpiry(1440); // 24 hours

    const user = await AuthRepository.createUser({
      uuid: uuidv4(),
      fullName,
      email,
      password: hashedPassword,
      verificationToken,
      verificationExpires,
    });

    const accessToken = generateAccessToken(user.id, user.email, user.role);
    const refreshToken = generateRefreshToken(user.id);
    const refreshTokenExpires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await AuthRepository.updateRefreshToken(user.id, refreshToken, refreshTokenExpires);

    logger.info('User registered', { userId: user.id, email: user.email });

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  static async login(email, password) {
    const user = await AuthRepository.findUserByEmail(email);
    if (!user) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new ApiError(401, 'Invalid email or password');
    }

    await AuthRepository.updateLastLogin(user.id);

    const accessToken = generateAccessToken(user.id, user.email, user.role);
    const refreshToken = generateRefreshToken(user.id);
    const refreshTokenExpires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await AuthRepository.updateRefreshToken(user.id, refreshToken, refreshTokenExpires);

    logger.info('User logged in', { userId: user.id, email: user.email });

    const { password: _, ...userWithoutPassword } = user;

    return {
      user: {
        ...userWithoutPassword,
        uuid: user.uuid,
        fullName: user.fullName,
        role: user.role,
        isVerified: user.isVerified,
      },
      accessToken,
      refreshToken,
    };
  }

  static async refreshAccessToken(refreshToken) {
    try {
      const decoded = verifyRefreshToken(refreshToken);

      const isBlacklisted = await AuthRepository.isTokenBlacklisted(refreshToken);
      if (isBlacklisted) {
        throw new ApiError(401, 'Refresh token has been revoked');
      }

      const user = await AuthRepository.findUserById(decoded.id);
      if (!user || user.refreshToken !== refreshToken) {
        throw new ApiError(401, 'Invalid refresh token');
      }

      const newAccessToken = generateAccessToken(user.id, user.email, user.role);
      const newRefreshToken = generateRefreshToken(user.id);
      const refreshTokenExpires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      await AuthRepository.updateRefreshToken(user.id, newRefreshToken, refreshTokenExpires);

      logger.info('Access token refreshed', { userId: user.id });

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(401, 'Invalid refresh token');
    }
  }

  static async logout(userId, refreshToken) {
    await AuthRepository.invalidateRefreshToken(userId);

    if (refreshToken) {
      try {
        const decoded = verifyRefreshToken(refreshToken);
        const expiresAt = new Date(decoded.exp * 1000);
        await AuthRepository.addToRefreshTokenBlacklist(refreshToken, userId, expiresAt);
      } catch (error) {
        logger.warn('Failed to blacklist token', { userId });
      }
    }

    logger.info('User logged out', { userId });
  }

  static async changePassword(userId, currentPassword, newPassword) {
    const user = await AuthRepository.findUserById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const userWithPassword = await AuthRepository.findUserByEmail(user.email);
    const isPasswordValid = await comparePassword(currentPassword, userWithPassword.password);
    if (!isPasswordValid) {
      throw new ApiError(401, 'Current password is incorrect');
    }

    const hashedPassword = await hashPassword(newPassword);
    await AuthRepository.updatePassword(userId, hashedPassword);

    logger.info('User changed password', { userId });

    return { message: 'Password changed successfully' };
  }

  static async forgotPassword(email) {
    const user = await AuthRepository.findUserByEmail(email);
    if (!user) {
      // Don't reveal if email exists for security
      logger.info('Forgot password requested for non-existent email', { email });
      return { message: 'If email exists, reset link will be sent' };
    }

    const resetToken = generatePasswordResetToken();
    const resetExpires = getTokenExpiry(30); // 30 minutes

    await AuthRepository.setPasswordResetToken(user.id, resetToken, resetExpires);

    logger.info('Password reset token generated', { userId: user.id });

    return {
      message: 'If email exists, reset link will be sent',
      resetToken, // In production, send via email
    };
  }

  static async resetPassword(token, newPassword) {
    const user = await AuthRepository.findUserByPasswordResetToken(token);
    if (!user) {
      throw new ApiError(400, 'Reset token is invalid or expired');
    }

    const hashedPassword = await hashPassword(newPassword);
    await AuthRepository.updatePassword(user.id, hashedPassword);

    logger.info('User reset password', { userId: user.id });

    return { message: 'Password reset successfully' };
  }

  static async verifyEmail(token) {
    const user = await AuthRepository.findUserByVerificationToken(token);
    if (!user) {
      throw new ApiError(400, 'Verification token is invalid or expired');
    }

    const verifiedUser = await AuthRepository.verifyUserEmail(user.id);

    logger.info('Email verified', { userId: user.id });

    return {
      user: verifiedUser,
      message: 'Email verified successfully',
    };
  }

  static async sendVerificationEmail(userId) {
    const user = await AuthRepository.findUserById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    if (user.isVerified) {
      throw new ApiError(400, 'Email is already verified');
    }

    const verificationToken = generateVerificationToken();
    const verificationExpires = getTokenExpiry(1440); // 24 hours

    await AuthRepository.setVerificationToken(userId, verificationToken, verificationExpires);

    logger.info('Verification email sent', { userId });

    return {
      message: 'Verification email sent',
      verificationToken, // In production, send via email
    };
  }
}

export default AuthService;
