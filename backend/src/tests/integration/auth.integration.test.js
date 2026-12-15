const request = require("supertest");
const { randomUUID } = require("crypto");
const bcrypt = require("bcrypt");

const app = require("../../app");
const prisma = require("../../config/prisma");

const { assertTestDatabase } = require("../helpers/testDatabaseGuard");
const { cleanupTestDatabase } = require("../helpers/cleanupTestDatabase");

const jwt = require("jsonwebtoken");
const { hashToken } = require("../../utils/tokenUtils");

let databaseReady = false;

const validRegisterPayload = (overrides = {}) => ({
  name: "Test Customer",
  email: `customer-${randomUUID()}@example.com`,
  password: "Password123!",
  phone: "081234567890",
  ...overrides,
});

async function createTestUser(overrides = {}) {
  const passwordHash = await bcrypt.hash("Password123!", 12);

  return prisma.user.create({
    data: {
      name: "Login Test User",
      email: `login-${randomUUID()}@example.com`,
      passwordHash,
      phone: "081234567890",
      role: "CUSTOMER",
      isActive: true,
      ...overrides,
    },
  });
}

async function createAuthenticatedSession() {
  const user = await createTestUser();

  const response = await request(app).post("/api/auth/login").send({
    email: user.email,
    password: "Password123!",
  });

  const setCookie = response.headers["set-cookie"];

  const refreshCookie = setCookie?.find((cookie) =>
    cookie.startsWith("refreshToken="),
  );

  if (!refreshCookie) {
    throw new Error("Refresh token cookie was not returned");
  }

  const refreshToken = refreshCookie.split(";")[0].replace("refreshToken=", "");

  return {
    user,
    refreshToken,
    accessToken: response.body.data.accessToken,
  };
}

async function createAdminUser() {
  const passwordHash = await bcrypt.hash("Password123!", 12);

  return prisma.user.create({
    data: {
      name: "Admin Test User",
      email: `admin-${randomUUID()}@example.com`,
      passwordHash,
      role: "ADMIN",
      isActive: true,
    },
  });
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
  try {
    if (databaseReady) {
      await cleanupTestDatabase();
    }
  } finally {
    await prisma.$disconnect();
  }
});

describe("POST /api/auth/register", () => {
  test("should register a new customer successfully", async () => {
    const payload = validRegisterPayload();

    const response = await request(app)
      .post("/api/auth/register")
      .send(payload);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("User registered successfully");

    expect(response.body.data).toMatchObject({
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      role: "CUSTOMER",
    });

    expect(response.body.data.id).toBeDefined();
    expect(response.body.data.createdAt).toBeDefined();

    expect(response.body.data.password).toBeUndefined();
    expect(response.body.data.passwordHash).toBeUndefined();
  });

  test("should store password as bcrypt hash", async () => {
    const payload = validRegisterPayload();

    const response = await request(app)
      .post("/api/auth/register")
      .send(payload);

    expect(response.status).toBe(201);

    const user = await prisma.user.findUnique({
      where: {
        email: payload.email,
      },
    });

    expect(user).not.toBeNull();
    expect(user.passwordHash).not.toBe(payload.password);

    const passwordMatches = await bcrypt.compare(
      payload.password,
      user.passwordHash,
    );

    expect(passwordMatches).toBe(true);
  });

  test("should normalize email to lowercase", async () => {
    const payload = validRegisterPayload({
      email: `CUSTOMER-${randomUUID()}@EXAMPLE.COM`,
    });

    const response = await request(app)
      .post("/api/auth/register")
      .send(payload);

    expect(response.status).toBe(201);
    expect(response.body.data.email).toBe(payload.email.toLowerCase());

    const user = await prisma.user.findUnique({
      where: {
        email: payload.email.toLowerCase(),
      },
    });

    expect(user).not.toBeNull();
  });

  test("should reject duplicate email", async () => {
    const payload = validRegisterPayload();

    const firstResponse = await request(app)
      .post("/api/auth/register")
      .send(payload);

    expect(firstResponse.status).toBe(201);

    const secondResponse = await request(app)
      .post("/api/auth/register")
      .send(payload);

    expect(secondResponse.status).toBe(409);
    expect(secondResponse.body.success).toBe(false);
    expect(secondResponse.body.message).toBe("Email is already registered");
  });

  test.each([
    ["name shorter than 2 characters", { name: "A" }],
    ["name longer than 100 characters", { name: "A".repeat(101) }],
    ["invalid email format", { email: "invalid-email" }],
    ["password shorter than 8 characters", { password: "1234567" }],
    ["password longer than 72 characters", { password: "A".repeat(73) }],
  ])("should reject %s", async (scenario, overrides) => {
    const payload = validRegisterPayload(overrides);

    const response = await request(app)
      .post("/api/auth/register")
      .send(payload);

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");
    expect(response.body.errors).toBeDefined();
  });

  test("should allow registration without phone number", async () => {
    const payload = validRegisterPayload();
    delete payload.phone;

    const response = await request(app)
      .post("/api/auth/register")
      .send(payload);

    expect(response.status).toBe(201);
    expect(response.body.data.phone).toBeNull();
  });

  test("should assign CUSTOMER role by default", async () => {
    const payload = validRegisterPayload({
      role: "ADMIN",
    });

    const response = await request(app)
      .post("/api/auth/register")
      .send(payload);

    expect(response.status).toBe(201);
    expect(response.body.data.role).toBe("CUSTOMER");
  });
});

describe("POST /api/auth/login", () => {
  test("should login successfully with valid credentials", async () => {
    const password = "Password123!";

    const user = await createTestUser({
      passwordHash: await bcrypt.hash(password, 12),
    });

    const response = await request(app).post("/api/auth/login").send({
      email: user.email,
      password,
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Login successful");

    expect(response.body.data.user).toMatchObject({
      id: user.id,
      name: user.name,
      email: user.email,
      role: "CUSTOMER",
    });

    expect(response.body.data.accessToken).toBeDefined();
    expect(response.body.data.user.password).toBeUndefined();
    expect(response.body.data.user.passwordHash).toBeUndefined();
  });

  test("should reject unregistered email", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: "unknown@example.com",
      password: "Password123!",
    });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Invalid email or password");
  });

  test("should reject incorrect password", async () => {
    const user = await createTestUser();

    const response = await request(app).post("/api/auth/login").send({
      email: user.email,
      password: "WrongPassword123!",
    });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Invalid email or password");
  });

  test("should normalize uppercase email during login", async () => {
    const user = await createTestUser();

    const response = await request(app).post("/api/auth/login").send({
      email: user.email.toUpperCase(),
      password: "Password123!",
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  test("should reject invalid email format", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: "invalid-email",
      password: "Password123!",
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject missing password", async () => {
    const user = await createTestUser();

    const response = await request(app).post("/api/auth/login").send({
      email: user.email,
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject password longer than 72 characters", async () => {
    const user = await createTestUser();

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: user.email,
        password: "A".repeat(73),
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("should reject inactive account", async () => {
    const user = await createTestUser({
      isActive: false,
    });

    const response = await request(app).post("/api/auth/login").send({
      email: user.email,
      password: "Password123!",
    });

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Account is inactive");
  });

  test("should return valid access token", async () => {
    const user = await createTestUser();

    const response = await request(app).post("/api/auth/login").send({
      email: user.email,
      password: "Password123!",
    });

    expect(response.status).toBe(200);

    const decoded = jwt.verify(
      response.body.data.accessToken,
      process.env.JWT_ACCESS_SECRET,
      {
        algorithms: ["HS256"],
      },
    );

    expect(decoded.userId).toBe(user.id);
    expect(decoded.role).toBe("CUSTOMER");
  });

  test("should store refresh token as hash in database", async () => {
    const user = await createTestUser();

    const response = await request(app).post("/api/auth/login").send({
      email: user.email,
      password: "Password123!",
    });

    expect(response.status).toBe(200);

    const cookies = response.headers["set-cookie"];
    expect(cookies).toBeDefined();

    const refreshCookie = cookies.find((cookie) =>
      cookie.startsWith("refreshToken="),
    );

    expect(refreshCookie).toBeDefined();

    const rawToken = decodeURIComponent(
      refreshCookie.split(";")[0].split("=")[1],
    );

    const tokenHash = hashToken(rawToken);

    const storedToken = await prisma.refreshToken.findUnique({
      where: {
        tokenHash,
      },
    });

    expect(storedToken).not.toBeNull();
    expect(storedToken.userId).toBe(user.id);
    expect(storedToken.tokenHash).not.toBe(rawToken);
    expect(storedToken.revokedAt).toBeNull();
  });

  test("should set secure refresh cookie attributes", async () => {
    const user = await createTestUser();

    const response = await request(app).post("/api/auth/login").send({
      email: user.email,
      password: "Password123!",
    });

    expect(response.status).toBe(200);

    const cookies = response.headers["set-cookie"];

    const refreshCookie = cookies.find((cookie) =>
      cookie.startsWith("refreshToken="),
    );

    expect(refreshCookie).toBeDefined();

    expect(refreshCookie).toMatch(/HttpOnly/i);
    expect(refreshCookie).toMatch(/SameSite=Lax/i);
    expect(refreshCookie).toMatch(/Path=\//i);

    // Secure must be absent in test/development mode.
    if (process.env.NODE_ENV !== "production") {
      expect(refreshCookie).not.toMatch(/;\s*Secure/i);
    }
  });
});

describe("POST /api/auth/refresh", () => {
  const clientOrigin = process.env.CLIENT_ORIGIN;

  const refreshRequest = (token) =>
    request(app)
      .post("/api/auth/refresh")
      .set("Origin", clientOrigin)
      .set("Cookie", `refreshToken=${token}`);

  test("should refresh access token successfully", async () => {
    const { user, refreshToken } = await createAuthenticatedSession();

    const response = await refreshRequest(refreshToken);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.id).toBe(user.id);
    expect(response.body.data.accessToken).toBeDefined();
    expect(response.body.data.accessToken).not.toBe("");

    const decoded = jwt.verify(
      response.body.data.accessToken,
      process.env.JWT_ACCESS_SECRET,
      { algorithms: ["HS256"] },
    );

    expect(decoded.userId).toBe(user.id);
  });

  test("should rotate refresh token after successful refresh", async () => {
    const { refreshToken } = await createAuthenticatedSession();

    const oldTokenHash = hashToken(refreshToken);

    const response = await refreshRequest(refreshToken);

    expect(response.status).toBe(200);

    const newCookie = response.headers["set-cookie"]?.find((cookie) =>
      cookie.startsWith("refreshToken="),
    );

    expect(newCookie).toBeDefined();

    const newRefreshToken = newCookie
      .split(";")[0]
      .replace("refreshToken=", "");

    expect(newRefreshToken).not.toBe(refreshToken);

    const oldTokenRecord = await prisma.refreshToken.findUnique({
      where: { tokenHash: oldTokenHash },
    });

    expect(oldTokenRecord.revokedAt).not.toBeNull();

    const newTokenRecord = await prisma.refreshToken.findUnique({
      where: {
        tokenHash: hashToken(newRefreshToken),
      },
    });

    expect(newTokenRecord).not.toBeNull();
    expect(newTokenRecord.revokedAt).toBeNull();
  });

  test("should reject reuse of old refresh token", async () => {
    const { refreshToken } = await createAuthenticatedSession();

    const firstResponse = await refreshRequest(refreshToken);

    expect(firstResponse.status).toBe(200);

    const secondResponse = await refreshRequest(refreshToken);

    expect(secondResponse.status).toBe(401);
  });

  test("should reject request without refresh token", async () => {
    const response = await request(app)
      .post("/api/auth/refresh")
      .set("Origin", clientOrigin);

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Refresh token is required");
  });

  test("should reject invalid refresh token", async () => {
    const response = await refreshRequest("invalid-refresh-token");

    expect(response.status).toBe(401);
  });

  test("should reject expired refresh token", async () => {
    const user = await createTestUser();

    const expiredToken = jwt.sign(
      {
        userId: user.id,
        tokenId: randomUUID(),
      },
      process.env.JWT_REFRESH_SECRET,
      {
        algorithm: "HS256",
        expiresIn: -1,
      },
    );

    const response = await refreshRequest(expiredToken);

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Refresh token has expired");
  });

  test("should reject revoked refresh token", async () => {
    const { refreshToken } = await createAuthenticatedSession();

    await prisma.refreshToken.update({
      where: {
        tokenHash: hashToken(refreshToken),
      },
      data: {
        revokedAt: new Date(),
      },
    });

    const response = await refreshRequest(refreshToken);

    expect(response.status).toBe(401);
  });

  test("should reject refresh token from inactive user", async () => {
    const { user, refreshToken } = await createAuthenticatedSession();

    await prisma.user.update({
      where: { id: user.id },
      data: { isActive: false },
    });

    const response = await refreshRequest(refreshToken);

    expect(response.status).toBe(403);
    expect(response.body.message).toBe("Account is inactive");
  });

  test("should reject refresh request without Origin header", async () => {
    const { refreshToken } = await createAuthenticatedSession();

    const response = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", `refreshToken=${refreshToken}`);

    expect(response.status).toBe(403);
    expect(response.body.message).toBe("Invalid request origin");
  });

  test("should reject refresh request with invalid Origin", async () => {
    const { refreshToken } = await createAuthenticatedSession();

    const response = await request(app)
      .post("/api/auth/refresh")
      .set("Origin", "http://malicious.example")
      .set("Cookie", `refreshToken=${refreshToken}`);

    expect(response.status).toBe(403);
    expect(response.body.message).toBe("Invalid request origin");
  });

  test("should set secure refresh cookie attributes", async () => {
    const { refreshToken } = await createAuthenticatedSession();

    const response = await refreshRequest(refreshToken);

    expect(response.status).toBe(200);

    const setCookie = response.headers["set-cookie"]?.find((cookie) =>
      cookie.startsWith("refreshToken="),
    );

    expect(setCookie).toBeDefined();
    expect(setCookie).toMatch(/HttpOnly/i);
    expect(setCookie).toMatch(/SameSite=Lax/i);
    expect(setCookie).toMatch(/Path=\//i);

    if (process.env.NODE_ENV !== "production") {
      expect(setCookie).not.toMatch(/Secure/i);
    }
  });
});

describe("POST /api/auth/logout", () => {
  const clientOrigin = process.env.CLIENT_ORIGIN;

  const logoutRequest = (token) =>
    request(app)
      .post("/api/auth/logout")
      .set("Origin", clientOrigin)
      .set("Cookie", `refreshToken=${token}`);

  const refreshRequest = (token) =>
    request(app)
      .post("/api/auth/refresh")
      .set("Origin", clientOrigin)
      .set("Cookie", `refreshToken=${token}`);

  test("should logout successfully and revoke refresh token", async () => {
    const { refreshToken } = await createAuthenticatedSession();

    const tokenHash = hashToken(refreshToken);

    const response = await logoutRequest(refreshToken);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Logout successful");

    const storedToken = await prisma.refreshToken.findUnique({
      where: { tokenHash },
    });

    expect(storedToken).not.toBeNull();
    expect(storedToken.revokedAt).not.toBeNull();
  });

  test("should prevent reuse of refresh token after logout", async () => {
    const { refreshToken } = await createAuthenticatedSession();

    const logoutResponse = await logoutRequest(refreshToken);

    expect(logoutResponse.status).toBe(200);

    const refreshResponse = await refreshRequest(refreshToken);

    expect(refreshResponse.status).toBe(401);
  });

  test("should clear refresh token cookie after logout", async () => {
    const { refreshToken } = await createAuthenticatedSession();

    const response = await logoutRequest(refreshToken);

    expect(response.status).toBe(200);

    const clearedCookie = response.headers["set-cookie"]?.find((cookie) =>
      cookie.startsWith("refreshToken="),
    );

    expect(clearedCookie).toBeDefined();
    expect(clearedCookie).toMatch(/Expires=/i);
    expect(clearedCookie).toMatch(/Path=\//i);
    expect(clearedCookie).toMatch(/HttpOnly/i);
    expect(clearedCookie).toMatch(/SameSite=Lax/i);
  });

  test("should logout successfully without refresh token", async () => {
    const response = await request(app)
      .post("/api/auth/logout")
      .set("Origin", clientOrigin);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Logout successful");
  });

  test("should reject logout request without Origin header", async () => {
    const { refreshToken } = await createAuthenticatedSession();

    const response = await request(app)
      .post("/api/auth/logout")
      .set("Cookie", `refreshToken=${refreshToken}`);

    expect(response.status).toBe(403);
    expect(response.body.message).toBe("Invalid request origin");
  });

  test("should reject logout request with invalid Origin", async () => {
    const { refreshToken } = await createAuthenticatedSession();

    const response = await request(app)
      .post("/api/auth/logout")
      .set("Origin", "http://malicious.example")
      .set("Cookie", `refreshToken=${refreshToken}`);

    expect(response.status).toBe(403);
    expect(response.body.message).toBe("Invalid request origin");
  });
});

describe("GET /api/auth/me - Authentication Middleware", () => {
  test("should reject request without Authorization header", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Authentication token is required");
  });

  test("should reject malformed Authorization header", async () => {
    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", "InvalidToken");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Authentication token is required");
  });

  test("should reject invalid access token", async () => {
    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", "Bearer invalid-access-token");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Invalid access token");
  });

  test("should reject expired access token", async () => {
    const user = await createTestUser();

    const expiredToken = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_ACCESS_SECRET,
      {
        algorithm: "HS256",
        expiresIn: -1,
      },
    );

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Access token has expired");
  });

  test("should authenticate user with valid access token", async () => {
    const { user, accessToken } = await createAuthenticatedSession();

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.id).toBe(user.id);
    expect(response.body.data.user.email).toBe(user.email);
    expect(response.body.data.user.role).toBe("CUSTOMER");
  });

  test("should reject access token belonging to deleted user", async () => {
    const { user, accessToken } = await createAuthenticatedSession();

    await prisma.user.delete({
      where: { id: user.id },
    });

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(401);
  });

  test("should reject access token belonging to inactive user", async () => {
    const { user, accessToken } = await createAuthenticatedSession();

    await prisma.user.update({
      where: { id: user.id },
      data: { isActive: false },
    });

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(403);
    expect(response.body.message).toBe("User account is inactive");
  });
});

