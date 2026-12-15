
const { authorizeRoles } = require("./roleMiddleware");

describe("Role Authorization Middleware Unit Tests", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {
      user: undefined,
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    next = jest.fn();
  });

  // ==========================================
  // AUTHENTICATION CHECK
  // ==========================================

  describe("Authentication Check", () => {
    test("should return 401 when req.user is missing", () => {
      const middleware = authorizeRoles("ADMIN");

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Authentication is required",
      });

      expect(next).not.toHaveBeenCalled();
    });

    test("should return 401 when req.user is null", () => {
      req.user = null;

      const middleware = authorizeRoles("CUSTOMER");

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ==========================================
  // CUSTOMER AUTHORIZATION
  // ==========================================

  describe("Customer Authorization", () => {
    beforeEach(() => {
      req.user = {
        id: "user-001",
        role: "CUSTOMER",
      };
    });

    test("should allow CUSTOMER to access CUSTOMER endpoint", () => {
      const middleware = authorizeRoles("CUSTOMER");

      middleware(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
      expect(res.status).not.toHaveBeenCalled();
    });

    test("should reject CUSTOMER accessing ADMIN endpoint", () => {
      const middleware = authorizeRoles("ADMIN");

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message:
          "You do not have permission to access this resource",
      });

      expect(next).not.toHaveBeenCalled();
    });
  });

  // ==========================================
  // ADMIN AUTHORIZATION
  // ==========================================

  describe("Admin Authorization", () => {
    beforeEach(() => {
      req.user = {
        id: "admin-001",
        role: "ADMIN",
      };
    });

    test("should allow ADMIN to access ADMIN endpoint", () => {
      const middleware = authorizeRoles("ADMIN");

      middleware(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
      expect(res.status).not.toHaveBeenCalled();
    });

    test("should reject ADMIN when only CUSTOMER is allowed", () => {
      const middleware = authorizeRoles("CUSTOMER");

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ==========================================
  // MULTIPLE ALLOWED ROLES
  // ==========================================

  describe("Multiple Allowed Roles", () => {
    test("should allow CUSTOMER when multiple roles are permitted", () => {
      req.user = {
        id: "user-001",
        role: "CUSTOMER",
      };

      const middleware = authorizeRoles("ADMIN", "CUSTOMER");

      middleware(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
      expect(res.status).not.toHaveBeenCalled();
    });

    test("should allow ADMIN when multiple roles are permitted", () => {
      req.user = {
        id: "admin-001",
        role: "ADMIN",
      };

      const middleware = authorizeRoles("ADMIN", "CUSTOMER");

      middleware(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
    });

    test("should reject role not included in allowed roles", () => {
      req.user = {
        id: "guest-001",
        role: "GUEST",
      };

      const middleware = authorizeRoles("ADMIN", "CUSTOMER");

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ==========================================
  // INVALID ROLE
  // ==========================================

  describe("Invalid Role", () => {
    test("should reject user without role", () => {
      req.user = {
        id: "user-001",
      };

      const middleware = authorizeRoles("ADMIN", "CUSTOMER");

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test("should reject unknown role", () => {
      req.user = {
        id: "user-001",
        role: "SUPER_ADMIN",
      };

      const middleware = authorizeRoles("ADMIN", "CUSTOMER");

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ==========================================
  // EMPTY ALLOWED ROLES
  // ==========================================

  describe("Empty Allowed Roles", () => {
    test("should reject all authenticated users when no roles are allowed", () => {
      req.user = {
        id: "user-001",
        role: "CUSTOMER",
      };

      const middleware = authorizeRoles();

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });
  });
});
