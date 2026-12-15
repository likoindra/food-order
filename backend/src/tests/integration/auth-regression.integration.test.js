
const request = require("supertest");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");

const app = require("../../app");
const prisma = require("../../config/prisma");

const { assertTestDatabase } = require("../helpers/testDatabaseGuard");
const {cleanupTestDatabase} = require("../helpers/cleanupTestDatabase");

let databaseReady = false;

const PASSWORD = "Password123!";
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN;

async function createUser(role = "CUSTOMER") {
  const passwordHash = await bcrypt.hash(PASSWORD, 12);

  return prisma.user.create({
    data: {
      name: `${role} Regression User`,
      email: `${role.toLowerCase()}-${randomUUID()}@example.com`,
      passwordHash,
      role,
      isActive: true,
    },
  });
}

async function loginUser(email) {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email,
      password: PASSWORD,
    });

  if (response.status !== 200) {
    throw new Error(`Login failed: ${JSON.stringify(response.body)}`);
  }

  const cookie = response.headers["set-cookie"]?.find((item) =>
    item.startsWith("refreshToken="),
  );

  if (!cookie) {
    throw new Error("Refresh token cookie not found");
  }

  return {
    accessToken: response.body.data.accessToken,
    refreshToken: cookie.split(";")[0].replace("refreshToken=", ""),
  };
}

const refreshRequest = (token) =>
  request(app)
    .post("/api/auth/refresh")
    .set("Origin", CLIENT_ORIGIN)
    .set("Cookie", `refreshToken=${token}`);

const logoutRequest = (token) =>
  request(app)
    .post("/api/auth/logout")
    .set("Origin", CLIENT_ORIGIN)
    .set("Cookie", `refreshToken=${token}`);

const protectedRequest = (token) =>
  request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${token}`);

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

describe("Authentication & Authorization Regression", () => {
  test("should complete registration and login flow", async () => {
    const email = `register-${randomUUID()}@example.com`;

    const registerResponse = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Regression Customer",
        email,
        password: PASSWORD,
      });

    expect(registerResponse.status).toBe(201);

    const login = await loginUser(email);

    expect(login.accessToken).toBeDefined();
    expect(login.refreshToken).toBeDefined();

    const meResponse = await protectedRequest(login.accessToken);

    expect(meResponse.status).toBe(200);
    expect(meResponse.body.data.user.email).toBe(email);
  });

  test("should complete refresh token rotation flow", async () => {
    const user = await createUser();
    const login = await loginUser(user.email);

    const oldHash = require("../../utils/tokenUtils")
      .hashToken(login.refreshToken);

    const refreshResponse = await refreshRequest(login.refreshToken);

    expect(refreshResponse.status).toBe(200);

    const newAccessToken = refreshResponse.body.data.accessToken;

    const newCookie = refreshResponse.headers["set-cookie"]?.find(
      (item) => item.startsWith("refreshToken="),
    );

    expect(newCookie).toBeDefined();

    const newRefreshToken = newCookie
      .split(";")[0]
      .replace("refreshToken=", "");

    expect(newRefreshToken).not.toBe(login.refreshToken);

    const oldRecord = await prisma.refreshToken.findUnique({
      where: { tokenHash: oldHash },
    });

    expect(oldRecord.revokedAt).not.toBeNull();

    const protectedResponse = await protectedRequest(newAccessToken);

    expect(protectedResponse.status).toBe(200);
    expect(protectedResponse.body.data.user.id).toBe(user.id);

    const reusedResponse = await refreshRequest(login.refreshToken);

    expect(reusedResponse.status).toBe(401);
  });

  test("should complete logout and token revocation flow", async () => {
    const user = await createUser();
    const login = await loginUser(user.email);

    const tokenHash = require("../../utils/tokenUtils")
      .hashToken(login.refreshToken);

    const logoutResponse = await logoutRequest(login.refreshToken);

    expect(logoutResponse.status).toBe(200);

    const tokenRecord = await prisma.refreshToken.findUnique({
      where: { tokenHash },
    });

    expect(tokenRecord.revokedAt).not.toBeNull();

    const refreshResponse = await refreshRequest(login.refreshToken);

    expect(refreshResponse.status).toBe(401);

    // Access token remains valid until its expiration.
    const accessResponse = await protectedRequest(login.accessToken);

    expect(accessResponse.status).toBe(200);
  });

  test("should enforce CUSTOMER and ADMIN role permissions", async () => {
    const customer = await createUser("CUSTOMER");
    const admin = await createUser("ADMIN");

    const customerLogin = await loginUser(customer.email);
    const adminLogin = await loginUser(admin.email);

    const customerResponse = await request(app)
      .get("/api/admin/test")
      .set("Authorization", `Bearer ${customerLogin.accessToken}`);

    const adminResponse = await request(app)
      .get("/api/admin/test")
      .set("Authorization", `Bearer ${adminLogin.accessToken}`);

    expect(customerResponse.status).toBe(403);
    expect(adminResponse.status).toBe(200);
    expect(adminResponse.body.data.user.role).toBe("ADMIN");
  });

  test("should reject inactive user despite having valid access token", async () => {
    const user = await createUser();
    const login = await loginUser(user.email);

    await prisma.user.update({
      where: { id: user.id },
      data: { isActive: false },
    });

    const response = await protectedRequest(login.accessToken);

    expect(response.status).toBe(403);
    expect(response.body.message).toBe("User account is inactive");
  });
});
