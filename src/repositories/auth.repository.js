import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class AuthRepository {
  static async createUser(userData) {
    return prisma.user.create({
      data: userData,
      select: {
        id: true,
        uuid: true,
        fullName: true,
        email: true,
        role: true,
        isVerified: true,
        createdAt: true,
      },
    });
  }

  static async findUserByEmail(email) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  static async findUserById(id) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        uuid: true,
        fullName: true,
        email: true,
        role: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  static async findUserByUuid(uuid) {
    return prisma.user.findUnique({
      where: { uuid },
      select: {
        id: true,
        uuid: true,
        fullName: true,
        email: true,
        role: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  static async updateUser(id, updateData) {
    return prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        uuid: true,
        fullName: true,
        email: true,
        role: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  static async updateRefreshToken(userId, refreshToken, expiresAt) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        refreshToken,
        refreshTokenExpires: expiresAt,
      },
    });
  }

  static async findUserByRefreshToken(refreshToken) {
    return prisma.user.findFirst({
      where: { refreshToken },
    });
  }

  static async invalidateRefreshToken(userId) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        refreshToken: null,
        refreshTokenExpires: null,
      },
    });
  }

  static async updatePassword(userId, hashedPassword) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        passwordResetToken: null,
        passwordResetExpires: null,
      },
    });
  }

  static async findUserByPasswordResetToken(token) {
    return prisma.user.findFirst({
      where: {
        passwordResetToken: token,
        passwordResetExpires: {
          gt: new Date(),
        },
      },
    });
  }

  static async setPasswordResetToken(userId, token, expiresAt) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        passwordResetToken: token,
        passwordResetExpires: expiresAt,
      },
    });
  }

  static async setVerificationToken(userId, token, expiresAt) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        verificationToken: token,
        verificationExpires: expiresAt,
      },
    });
  }

  static async findUserByVerificationToken(token) {
    return prisma.user.findFirst({
      where: {
        verificationToken: token,
        verificationExpires: {
          gt: new Date(),
        },
      },
    });
  }

  static async verifyUserEmail(userId) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        isVerified: true,
        verificationToken: null,
        verificationExpires: null,
      },
      select: {
        id: true,
        uuid: true,
        fullName: true,
        email: true,
        role: true,
        isVerified: true,
        createdAt: true,
      },
    });
  }

  static async updateLastLogin(userId) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        lastLogin: new Date(),
      },
    });
  }

  static async addToRefreshTokenBlacklist(token, userId, expiresAt) {
    return prisma.refreshTokenBlacklist.create({
      data: {
        token,
        userId,
        expiresAt,
      },
    });
  }

  static async isTokenBlacklisted(token) {
    const record = await prisma.refreshTokenBlacklist.findUnique({
      where: { token },
    });
    return !!record;
  }

  static async createAuditLog(userId, action, resource, details, ipAddress, userAgent) {
    return prisma.auditLog.create({
      data: {
        userId,
        action,
        resource,
        details,
        ipAddress,
        userAgent,
      },
    });
  }
}

export default AuthRepository;
