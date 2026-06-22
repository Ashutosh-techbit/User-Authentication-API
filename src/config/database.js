import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger.js';

const prisma = new PrismaClient();

const maxRetries = 3;
const retryDelay = 1000;

export const connectDatabase = async () => {
  let retries = 0;

  while (retries < maxRetries) {
    try {
      await prisma.$connect();
      logger.info('Database connected successfully');
      return;
    } catch (error) {
      retries += 1;
      logger.error(`Database connection failed (attempt ${retries}/${maxRetries})`, {
        error: error.message,
      });

      if (retries < maxRetries) {
        logger.info(`Retrying in ${retryDelay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, retryDelay));
      }
    }
  }

  throw new Error('Failed to connect to database after maximum retries');
};

export const disconnectDatabase = async () => {
  await prisma.$disconnect();
  logger.info('Database disconnected');
};

export default { connectDatabase, disconnectDatabase };
