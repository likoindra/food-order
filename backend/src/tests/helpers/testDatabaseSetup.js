const prisma = require("../../config/prisma");
const { assertTestDatabase } = require("./testDatabaseGuard");
const { cleanupTestDatabase } = require("./cleanupTestDatabase");

async function setupTestDatabase() {
  assertTestDatabase();

  await prisma.$connect();
  await cleanupTestDatabase();
}

async function teardownTestDatabase() {
  await prisma.$disconnect();
}

module.exports = {
  setupTestDatabase,
  teardownTestDatabase,
};