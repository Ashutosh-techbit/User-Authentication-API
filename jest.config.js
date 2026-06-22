export default {
  testEnvironment: 'node',
  coveragePathIgnorePatterns: ['/node_modules/'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/server.js',
    '!src/prisma/**',
  ],
  testMatch: ['**/tests/**/*.test.js'],
  transformIgnorePatterns: ['node_modules/'],
  maxWorkers: 1,
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
};
