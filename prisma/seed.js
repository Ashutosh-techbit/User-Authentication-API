import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { hashPassword } from '../src/utils/password.js';

const prisma = new PrismaClient();

async function seed() {
  try {
    console.log('Starting database seed...');

    // Clean existing data
    await prisma.auditLog.deleteMany();
    await prisma.refreshTokenBlacklist.deleteMany();
    await prisma.user.deleteMany();

    // Create seed users
    const adminPasswordHash = await hashPassword('Admin@1234');
    const userPasswordHash = await hashPassword('User@1234');

    const adminUser = await prisma.user.create({
      data: {
        uuid: uuidv4(),
        fullName: 'Admin User',
        email: 'admin@example.com',
        password: adminPasswordHash,
        role: 'admin',
        isVerified: true,
        isActive: true,
      },
    });

    const regularUser = await prisma.user.create({
      data: {
        uuid: uuidv4(),
        fullName: 'John Doe',
        email: 'john@example.com',
        password: userPasswordHash,
        role: 'user',
        isVerified: true,
        isActive: true,
      },
    });

    const unverifiedUser = await prisma.user.create({
      data: {
        uuid: uuidv4(),
        fullName: 'Jane Doe',
        email: 'jane@example.com',
        password: userPasswordHash,
        role: 'user',
        isVerified: false,
        isActive: true,
      },
    });

    console.log('✅ Seed data created successfully');
    console.log('\nTest Users:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin Account:');
    console.log(`  Email:    ${adminUser.email}`);
    console.log(`  Password: Admin@1234`);
    console.log('');
    console.log('Regular User Account:');
    console.log(`  Email:    ${regularUser.email}`);
    console.log(`  Password: User@1234`);
    console.log('');
    console.log('Unverified User Account:');
    console.log(`  Email:    ${unverifiedUser.email}`);
    console.log(`  Password: User@1234`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

seed();
