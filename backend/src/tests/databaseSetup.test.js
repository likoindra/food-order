// const prisma = require("../config/prisma");
// const { assertTestDatabase } = require("./helpers/testDatabaseGuard");

// describe("Test Database Configuration", () => {
//   afterAll(async () => {
//     await prisma.$disconnect();
//   });

//   it("should use test environment", () => {
//     expect(process.env.NODE_ENV).toBe("test");
//   });

//   it("should use a valid test database URL", () => {
//     expect(() => assertTestDatabase()).not.toThrow();
//   });

//   it("should connect to the test database", async () => {
//     await expect(
//       prisma.$queryRaw`SELECT 1`
//     ).resolves.toBeDefined();
//   });
// });

const prisma = require("../config/prisma");

const {
  assertTestDatabase,
} = require("./helpers/testDatabaseGuard");

describe("Test Database Configuration", () => {
  beforeAll(async () => {
    assertTestDatabase();
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("should use test environment", () => {
    expect(process.env.NODE_ENV).toBe("test");
  });

  it("should use the configured test database", () => {
    expect(() => assertTestDatabase()).not.toThrow();
  });

  it("should connect to the test database", async () => {
    const result = await prisma.$queryRaw`SELECT 1`;

    expect(result).toBeDefined();
  });
});