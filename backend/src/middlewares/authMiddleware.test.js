
jest.mock("../config/prisma", () => ({
  user: {
    findUnique: jest.fn(),
  },
}));

const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");
const authenticateToken = require("./authMiddleware");

describe("Authentication Middleware Unit Tests", () => {
  const ACCESS_SECRET =
    "test_access_secret_12345678901234567890";

  const originalAccessSecret = process.env.JWT_ACCESS_SECRET;

  const mockUser = {
    id: "user-001",
    name: "Test Customer",
    email: "customer@test.com",
    role: "CUSTOMER",
    isActive: true,
  };

  let req;
  let res;
  let next;

  const generateToken = (payload, options = {}) => {
    return jwt.sign(payload, ACCESS_SECRET, {
      algorithm: "HS256",
      expiresIn: "15m",
      ...options,
    });
  };

  beforeEach(() => {
    jest.clearAllMocks();

    process.env.JWT_ACCESS_SECRET = ACCESS_SECRET;

    req = {
      headers: {},
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    next = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();

    if (originalAccessSecret === undefined) {
      delete process.env.JWT_ACCESS_SECRET;
    } else {
      process.env.JWT_ACCESS_SECRET = originalAccessSecret;
    }
  });

  // ==========================================
  // TOKEN VALIDATION
  // ==========================================

  describe("Token Validation", () => {
    test("should reject request when authorization header is missing", async () => {
      await authenticateToken(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Authentication token is required",
      });

      expect(next).not.toHaveBeenCalled();
    });

    test("should reject request when authorization format is invalid", async () => {
      req.headers.authorization = "InvalidToken";

      await authenticateToken(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Authentication token is required",
      });

      expect(next).not.toHaveBeenCalled();
    });

    test("should reject request when Bearer token is empty", async () => {
      req.headers.authorization = "Bearer ";

      await authenticateToken(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });

    test("should reject request when JWT access secret is missing", async () => {
      delete process.env.JWT_ACCESS_SECRET;

      req.headers.authorization = `Bearer ${generateToken({
        userId: mockUser.id,
      })}`;

      jest.spyOn(console, "error").mockImplementation(() => {});

      await authenticateToken(req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Internal server error",
      });

      expect(next).not.toHaveBeenCalled();
      expect(prisma.user.findUnique).not.toHaveBeenCalled();
    });

    test("should reject an invalid JWT token", async () => {
      req.headers.authorization = "Bearer invalid.jwt.token";

      await authenticateToken(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Invalid access token",
      });

      expect(next).not.toHaveBeenCalled();
    });

    test("should reject an expired JWT token", async () => {
      const expiredToken = generateToken(
        { userId: mockUser.id },
        { expiresIn: "-1s" },
      );

      req.headers.authorization = `Bearer ${expiredToken}`;

      await authenticateToken(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Access token has expired",
      });

      expect(next).not.toHaveBeenCalled();
    });

    test("should reject JWT with invalid payload", async () => {
      const token = generateToken({
        role: "CUSTOMER",
      });

      req.headers.authorization = `Bearer ${token}`;

      await authenticateToken(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Invalid access token payload",
      });

      expect(prisma.user.findUnique).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ==========================================
  // USER VALIDATION
  // ==========================================

  describe("User Validation", () => {
    test("should reject request when user account does not exist", async () => {
      const token = generateToken({
        userId: "unknown-user",
      });

      req.headers.authorization = `Bearer ${token}`;

      prisma.user.findUnique.mockResolvedValue(null);

      await authenticateToken(req, res, next);

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: {
          id: "unknown-user",
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
        },
      });

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "User account not found",
      });

      expect(next).not.toHaveBeenCalled();
    });

    test("should reject request when user account is inactive", async () => {
      const token = generateToken({
        userId: mockUser.id,
      });

      req.headers.authorization = `Bearer ${token}`;

      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        isActive: false,
      });

      await authenticateToken(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "User account is inactive",
      });

      expect(next).not.toHaveBeenCalled();
    });
  });

  // ==========================================
  // AUTHENTICATION SUCCESS
  // ==========================================

  describe("Authentication Success", () => {
    test("should authenticate a valid customer", async () => {
      const token = generateToken({
        userId: mockUser.id,
        role: "CUSTOMER",
      });

      req.headers.authorization = `Bearer ${token}`;

      prisma.user.findUnique.mockResolvedValue(mockUser);

      await authenticateToken(req, res, next);

      expect(req.user).toEqual({
        id: mockUser.id,
        name: mockUser.name,
        email: mockUser.email,
        role: "CUSTOMER",
      });

      expect(next).toHaveBeenCalledTimes(1);
      expect(res.status).not.toHaveBeenCalled();
    });

    test("should authenticate a valid admin", async () => {
      const admin = {
        ...mockUser,
        id: "admin-001",
        role: "ADMIN",
      };

      const token = generateToken({
        userId: admin.id,
        role: "ADMIN",
      });

      req.headers.authorization = `Bearer ${token}`;

      prisma.user.findUnique.mockResolvedValue(admin);

      await authenticateToken(req, res, next);

      expect(req.user).toEqual({
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: "ADMIN",
      });

      expect(next).toHaveBeenCalledTimes(1);
    });

    test("should use database user role instead of JWT role", async () => {
      const token = generateToken({
        userId: mockUser.id,
        role: "ADMIN",
      });

      req.headers.authorization = `Bearer ${token}`;

      prisma.user.findUnique.mockResolvedValue(mockUser);

      await authenticateToken(req, res, next);

      expect(req.user.role).toBe("CUSTOMER");
      expect(next).toHaveBeenCalledTimes(1);
    });
  });

  // ==========================================
  // ERROR HANDLING
  // ==========================================

  describe("Error Handling", () => {
    test("should return 500 when database query fails", async () => {
      const token = generateToken({
        userId: mockUser.id,
      });

      req.headers.authorization = `Bearer ${token}`;

      prisma.user.findUnique.mockRejectedValue(
        new Error("Database connection failed"),
      );

      jest.spyOn(console, "error").mockImplementation(() => {});

      await authenticateToken(req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Internal server error",
      });

      expect(next).not.toHaveBeenCalled();
    });
  });
});
