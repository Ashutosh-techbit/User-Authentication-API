import { sendSuccessResponse } from '../utils/ApiResponse.js';
import AuthService from '../services/auth.service.js';
import { logger } from '../utils/logger.js';

export const registerController = async (req, res, next) => {
  try {
    const { fullName, email, password } = req.body;

    const { user, accessToken, refreshToken } = await AuthService.register(
      fullName,
      email,
      password
    );

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000,
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    logger.info('Registration response sent', { userId: user.id });

    return res.status(201).json(
      sendSuccessResponse(201, 'User registered successfully', {
        user,
        accessToken,
        refreshToken,
      })
    );
  } catch (error) {
    next(error);
  }
};

export const loginController = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const { user, accessToken, refreshToken } = await AuthService.login(email, password);

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000,
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    logger.info('Login response sent', { userId: user.id });

    return res.status(200).json(
      sendSuccessResponse(200, 'User logged in successfully', {
        user,
        accessToken,
        refreshToken,
      })
    );
  } catch (error) {
    next(error);
  }
};

export const refreshTokenController = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!refreshToken) {
      const error = new Error('Refresh token not provided');
      error.statusCode = 401;
      throw error;
    }

    const { accessToken, refreshToken: newRefreshToken } = await AuthService.refreshAccessToken(
      refreshToken
    );

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000,
    });

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    logger.info('Token refreshed', { userId: req.user?.id });

    return res.status(200).json(
      sendSuccessResponse(200, 'Token refreshed successfully', {
        accessToken,
        refreshToken: newRefreshToken,
      })
    );
  } catch (error) {
    next(error);
  }
};

export const logoutController = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const refreshToken = req.cookies?.refreshToken;

    if (userId) {
      await AuthService.logout(userId, refreshToken);
    }

    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    logger.info('Logout response sent', { userId });

    return res.status(200).json(sendSuccessResponse(200, 'Logged out successfully', null));
  } catch (error) {
    next(error);
  }
};

export const changePasswordController = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const { currentPassword, newPassword } = req.body;

    await AuthService.changePassword(userId, currentPassword, newPassword);

    logger.info('Password changed response sent', { userId });

    return res.status(200).json(sendSuccessResponse(200, 'Password changed successfully', null));
  } catch (error) {
    next(error);
  }
};

export const forgotPasswordController = async (req, res, next) => {
  try {
    const { email } = req.body;

    const result = await AuthService.forgotPassword(email);

    logger.info('Forgot password response sent', { email });

    return res.status(200).json(sendSuccessResponse(200, result.message, result));
  } catch (error) {
    next(error);
  }
};

export const resetPasswordController = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    await AuthService.resetPassword(token, newPassword);

    logger.info('Password reset response sent');

    return res.status(200).json(sendSuccessResponse(200, 'Password reset successfully', null));
  } catch (error) {
    next(error);
  }
};

export const verifyEmailController = async (req, res, next) => {
  try {
    const { token } = req.body;

    const result = await AuthService.verifyEmail(token);

    logger.info('Email verified response sent');

    return res.status(200).json(
      sendSuccessResponse(200, result.message, {
        user: result.user,
      })
    );
  } catch (error) {
    next(error);
  }
};

export const resendVerificationEmailController = async (req, res, next) => {
  try {
    const userId = req.user?.id;

    const result = await AuthService.sendVerificationEmail(userId);

    logger.info('Verification email resent', { userId });

    return res.status(200).json(sendSuccessResponse(200, result.message, result));
  } catch (error) {
    next(error);
  }
};

export default {
  registerController,
  loginController,
  refreshTokenController,
  logoutController,
  changePasswordController,
  forgotPasswordController,
  resetPasswordController,
  verifyEmailController,
  resendVerificationEmailController,
};
