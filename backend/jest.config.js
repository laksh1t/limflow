module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['<rootDir>/tests/**/*.test.js'],
  setupFiles: ['<rootDir>/tests/setup/env.js'],
  collectCoverageFrom: ['src/**/*.js', '!src/modules/ai/prompts/**'],
  clearMocks: true,
};
