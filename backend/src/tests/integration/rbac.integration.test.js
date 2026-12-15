
const request = require("supertest");
const bcrypt = require("bcrypt");
const { randomUUID } = require("crypto");

const app = require("../../app");
const prisma = require("../../config/prisma");

const { assertTestDatabase } = require("../helpers/testDatabaseGuard");
const {cleanupTestDatabase} = require("../helpers/cleanupTestDatabase");

let databaseReady = false;

async function createTestUser(role = "CUSTOMER") {
  const passwordHash = await bcrypt.hash("Password123!", 12);

  return prisma.user.create({
    data: {
      name: `${role} Test User`,
      email: `${role.toLowerCase()}-${randomUUID()}@example.com`,
      passwordHash,
      role,
      isActive: true,
    },
  });
}

async function getAccessToken(user) {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: user.email,
      password: "Password123!",
    });

  if (response.status !== 200) {
    throw new Error(
      `Failed to login test user: ${JSON.stringify(response.body)}`,
    );
  }

  return response.body.data.accessToken;
}

beforeAll(async () => {
  assertTestDatabase();
  await prisma.$connect();
  databaseReady = true;
});

beforeEach(async () => {
  await cleanupTestDatabase();
});

afterAll(async () => {
  if (databaseReady) {
    await cleanupTestDatabase();
    await prisma.$disconnect();
  }
});

describe("GET /api/admin/test - RBAC", () => {
  test("should allow ADMIN to access admin endpoint", async () => {
    const admin = await createTestUser("ADMIN");
    const accessToken = await getAccessToken(admin);

    const response = await request(app)
      .get("/api/admin/test")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Admin access granted");
    expect(response.body.data.user.id).toBe(admin.id);
    expect(response.body.data.user.role).toBe("ADMIN");
  });

  test("should reject CUSTOMER accessing admin endpoint", async () => {
    const customer = await createTestUser("CUSTOMER");
    const accessToken = await getAccessToken(customer);

    const response = await request(app)
      .get("/api/admin/test")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(403);
  });

  test("should reject request without access token", async () => {
    const response = await request(app)
      .get("/api/admin/test");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe(
      "Authentication token is required",
    );
  });

  test("should reject request with invalid access token", async () => {
    const response = await request(app)
      .get("/api/admin/test")
      .set("Authorization", "Bearer invalid-access-token");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Invalid access token");
  });

  test("should reject inactive ADMIN", async () => {
    const admin = await createTestUser("ADMIN");

    const accessToken = await getAccessToken(admin);

    await prisma.user.update({
      where: { id: admin.id },
      data: { isActive: false },
    });

    const response = await request(app)
      .get("/api/admin/test")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(403);
    expect(response.body.message).toBe("User account is inactive");
  });
});
