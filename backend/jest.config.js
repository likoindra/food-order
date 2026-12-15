
/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: "node",

  watchman: false,

  testMatch: [
    "<rootDir>/src/**/*.test.js",
    "<rootDir>/src/**/*.spec.js",
  ],

  clearMocks: true,
  restoreMocks: true,

  setupFiles: [
    "<rootDir>/src/tests/loadTestEnv.js",
  ],

  collectCoverageFrom: [
    "src/**/*.js",
    "!src/server.js",
    "!src/**/*.test.js",
    "!src/**/*.spec.js",
    "!src/tests/**",
  ],

  coverageDirectory: "coverage",

  coverageReporters: ["text", "lcov", "html"],
};
