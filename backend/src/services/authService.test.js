
const jwt = require("jsonwebtoken");

jest.mock("bcrypt", () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

jest.mock("../config/prisma", () => ({
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  refreshToken: {
    create: jest.fn(),
    findUnique: jest.fn(),
    updateMany: jest.fn(),
  },
  $transaction: jest.fn(),
}));

jest.mock("../utils/tokenUtils", () => ({
  generateAccessToken: jest.fn(),
  generateRefreshToken: jest.fn(),
  hashToken: jest.fn(),
}));

const bcrypt = require("bcrypt");
const prisma = require("../config/prisma");

const {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} = require("../utils/tokenUtils");

const {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
} = require("./authService");

const ACCESS_SECRET = "test_access_secret_12345678901234567890";
const REFRESH_SECRET = "test_refresh_secret_12345678901234567890";

const mockUser = {
  id: "user-001",
  name: "Test Customer",
  email: "customer@example.com",
  phone: "08123456789",
  passwordHash: "hashed-password",
  role: "CUSTOMER",
  isActive: true,
};

const createRefreshToken = (
  payload = {
    userId: mockUser.id,
    tokenId: "token-001",
  },
  expiresIn = "7d"
) => {
  return jwt.sign(payload, REFRESH_SECRET, {
    expiresIn,
    algorithm: "HS256",
  });
};

const createStoredToken = (overrides = {}) => ({
  id: "refresh-record-001",
  userId: mockUser.id,
  tokenHash: "hashed-old-token",
  revokedAt: null,
  expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  user: {
    id: mockUser.id,
    name: mockUser.name,
    email: mockUser.email,
    phone: mockUser.phone,
    role: mockUser.role,
    isActive: true,
  },
  ...overrides,
});

describe("authService", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    process.env.JWT_ACCESS_SECRET = ACCESS_SECRET;
    process.env.JWT_REFRESH_SECRET = REFRESH_SECRET;
    process.env.JWT_ACCESS_EXPIRES_IN = "15m";
    process.env.JWT_REFRESH_EXPIRES_IN = "7d";

    hashToken.mockImplementation((token) => `hashed:${token}`);

    generateAccessToken.mockReturnValue("mock-access-token");

    generateRefreshToken.mockReturnValue(
      createRefreshToken()
    );
  });

  afterAll(() => {
    delete process.env.JWT_ACCESS_SECRET;
    delete process.env.JWT_REFRESH_SECRET;
    delete process.env.JWT_ACCESS_EXPIRES_IN;
    delete process.env.JWT_REFRESH_EXPIRES_IN;
  });

  // REGISTER
  describe("registerUser", () => {
    const registerPayload = {
      name: "Test Customer",
      email: "customer@example.com",
      password: "Password123!",
      phone: "08123456789",
    };

    test("should register a new user successfully", async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      bcrypt.hash.mockResolvedValue("hashed-password");

      prisma.user.create.mockResolvedValue({
        id: mockUser.id,
        name: mockUser.name,
        email: mockUser.email,
        phone: mockUser.phone,
        role: "CUSTOMER",
      });

      const result = await registerUser(registerPayload);

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: registerPayload.email },
      });

      expect(bcrypt.hash).toHaveBeenCalledWith(
        registerPayload.password,
        12
      );

      expect(prisma.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            name: registerPayload.name,
            email: registerPayload.email,
            passwordHash: "hashed-password",
            phone: registerPayload.phone,
            role: "CUSTOMER",
          }),
        })
      );

      expect(result).toMatchObject({
        id: mockUser.id,
        email: mockUser.email,
        role: "CUSTOMER",
      });

      expect(result.passwordHash).toBeUndefined();
    });

    test("should use null when phone is not provided", async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      bcrypt.hash.mockResolvedValue("hashed-password");

      prisma.user.create.mockResolvedValue({
        id: mockUser.id,
      });

      await registerUser({
        name: "Test Customer",
        email: "customer@example.com",
        password: "Password123!",
      });

      expect(prisma.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            phone: null,
          }),
        })
      );
    });

    test("should reject registration when email already exists", async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(
        registerUser(registerPayload)
      ).rejects.toMatchObject({
        message: "Email is already registered",
        statusCode: 409,
      });

      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(prisma.user.create).not.toHaveBeenCalled();
    });
  });

  // LOGIN
  describe("loginUser", () => {
    const loginPayload = {
      email: mockUser.email,
      password: "Password123!",
    };

    test("should login successfully with valid credentials", async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      bcrypt.compare.mockResolvedValue(true);
      prisma.refreshToken.create.mockResolvedValue({});

      const result = await loginUser(loginPayload);

      expect(bcrypt.compare).toHaveBeenCalledWith(
        loginPayload.password,
        mockUser.passwordHash
      );

      expect(generateAccessToken).toHaveBeenCalledWith(mockUser);
      expect(generateRefreshToken).toHaveBeenCalledWith(mockUser);

      expect(prisma.refreshToken.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            tokenHash: expect.any(String),
            userId: mockUser.id,
            expiresAt: expect.any(Date),
          }),
        })
      );

      expect(result).toMatchObject({
        user: {
          id: mockUser.id,
          name: mockUser.name,
          email: mockUser.email,
          role: mockUser.role,
        },
        accessToken: "mock-access-token",
      });

      expect(result.refreshToken).toBeDefined();
      expect(result.refreshTokenExpiresAt).toBeInstanceOf(Date);
      expect(result.user.passwordHash).toBeUndefined();
    });

    test("should reject when email does not exist", async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        loginUser(loginPayload)
      ).rejects.toMatchObject({
        message: "Invalid email or password",
        statusCode: 401,
      });

      expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    test("should reject when password is incorrect", async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      bcrypt.compare.mockResolvedValue(false);

      await expect(
        loginUser(loginPayload)
      ).rejects.toMatchObject({
        message: "Invalid email or password",
        statusCode: 401,
      });

      expect(prisma.refreshToken.create).not.toHaveBeenCalled();
    });

    test("should reject when user account is inactive", async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        isActive: false,
      });

      bcrypt.compare.mockResolvedValue(true);

      await expect(
        loginUser(loginPayload)
      ).rejects.toMatchObject({
        message: "Account is inactive",
        statusCode: 403,
      });

      expect(generateAccessToken).not.toHaveBeenCalled();
    });

    test("should reject when access secret is missing", async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      bcrypt.compare.mockResolvedValue(true);

      delete process.env.JWT_ACCESS_SECRET;

      await expect(
        loginUser(loginPayload)
      ).rejects.toThrow("JWT_ACCESS_SECRET is not configured");

      expect(prisma.refreshToken.create).not.toHaveBeenCalled();
    });
  });

  // LOGOUT
  describe("logoutUser", () => {
    test("should revoke refresh token successfully", async () => {
      prisma.refreshToken.updateMany.mockResolvedValue({
        count: 1,
      });

      await logoutUser("old-refresh-token");

      expect(hashToken).toHaveBeenCalledWith(
        "old-refresh-token"
      );

      expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            tokenHash: "hashed:old-refresh-token",
            revokedAt: null,
          },
          data: {
            revokedAt: expect.any(Date),
          },
        })
      );
    });

    test("should not access database when token is missing", async () => {
      await logoutUser(null);

      expect(prisma.refreshToken.updateMany).not.toHaveBeenCalled();
    });
  });

  // REFRESH ACCESS TOKEN
  describe("refreshAccessToken", () => {
    const oldToken = createRefreshToken();

    test("should refresh tokens successfully", async () => {
      const storedToken = createStoredToken();

      const newRefreshToken = createRefreshToken({
        userId: mockUser.id,
        tokenId: "token-002",
      });

      prisma.refreshToken.findUnique.mockResolvedValue(
        storedToken
      );

      generateRefreshToken.mockReturnValue(newRefreshToken);

      prisma.$transaction.mockImplementation(async (callback) => {
        return callback({
          refreshToken: {
            updateMany: jest.fn().mockResolvedValue({
              count: 1,
            }),
            create: jest.fn().mockResolvedValue({
              expiresAt: new Date(
                Date.now() + 7 * 24 * 60 * 60 * 1000
              ),
            }),
          },
        });
      });

      const result = await refreshAccessToken(oldToken);

      expect(prisma.refreshToken.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            tokenHash: `hashed:${oldToken}`,
          },
        })
      );

      expect(prisma.$transaction).toHaveBeenCalled();

      expect(result).toMatchObject({
        user: {
          id: mockUser.id,
          email: mockUser.email,
          role: mockUser.role,
        },
        accessToken: "mock-access-token",
        refreshToken: newRefreshToken,
      });
    });

    test("should reject when refresh secret is missing", async () => {
      delete process.env.JWT_REFRESH_SECRET;

      await expect(
        refreshAccessToken(oldToken)
      ).rejects.toThrow(
        "JWT_REFRESH_SECRET is not configured"
      );

      expect(prisma.refreshToken.findUnique).not.toHaveBeenCalled();
    });

    test("should reject an invalid refresh token", async () => {
      await expect(
        refreshAccessToken("invalid-token")
      ).rejects.toMatchObject({
        message: "Invalid refresh token",
        statusCode: 401,
      });
    });

    test("should reject an expired refresh token", async () => {
      const expiredToken = createRefreshToken(
        undefined,
        "-1s"
      );

      await expect(
        refreshAccessToken(expiredToken)
      ).rejects.toMatchObject({
        message: "Refresh token has expired",
        statusCode: 401,
      });
    });

    test("should reject an invalid refresh token payload", async () => {
      const invalidPayloadToken = createRefreshToken({
        userId: mockUser.id,
      });

      await expect(
        refreshAccessToken(invalidPayloadToken)
      ).rejects.toMatchObject({
        message: "Invalid refresh token payload",
        statusCode: 401,
      });
    });

    test("should reject when refresh token is not stored", async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(null);

      await expect(
        refreshAccessToken(oldToken)
      ).rejects.toMatchObject({
        message: "Refresh token is invalid or revoked",
        statusCode: 401,
      });
    });

    test("should reject when refresh token has been revoked", async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(
        createStoredToken({
          revokedAt: new Date(),
        })
      );

      await expect(
        refreshAccessToken(oldToken)
      ).rejects.toMatchObject({
        message: "Refresh token is invalid or revoked",
        statusCode: 401,
      });
    });

    test("should reject when stored token has expired", async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(
        createStoredToken({
          expiresAt: new Date(Date.now() - 1000),
        })
      );

      await expect(
        refreshAccessToken(oldToken)
      ).rejects.toMatchObject({
        message: "Refresh token is invalid or revoked",
        statusCode: 401,
      });
    });

    test("should reject when token belongs to another user", async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(
        createStoredToken({
          user: {
            ...createStoredToken().user,
            id: "another-user",
          },
        })
      );

      await expect(
        refreshAccessToken(oldToken)
      ).rejects.toMatchObject({
        message: "Refresh token is invalid or revoked",
        statusCode: 401,
      });
    });

    test("should reject when user account is inactive", async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(
        createStoredToken({
          user: {
            ...createStoredToken().user,
            isActive: false,
          },
        })
      );

      await expect(
        refreshAccessToken(oldToken)
      ).rejects.toMatchObject({
        message: "Account is inactive",
        statusCode: 403,
      });
    });

    test("should reject when old token cannot be revoked during rotation", async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(
        createStoredToken()
      );

      prisma.$transaction.mockImplementation(async (callback) => {
        return callback({
          refreshToken: {
            updateMany: jest.fn().mockResolvedValue({
              count: 0,
            }),
            create: jest.fn(),
          },
        });
      });

      await expect(
        refreshAccessToken(oldToken)
      ).rejects.toMatchObject({
        message: "Refresh token is invalid or revoked",
        statusCode: 401,
      });
    });
  });
});
