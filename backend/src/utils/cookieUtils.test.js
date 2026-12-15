
const loadCookieUtils = (nodeEnv) => {
  jest.resetModules();
  process.env.NODE_ENV = nodeEnv;
  return require("./cookieUtils");
};

const originalNodeEnv = process.env.NODE_ENV;

afterEach(() => {
  if (originalNodeEnv === undefined) {
    delete process.env.NODE_ENV;
  } else {
    process.env.NODE_ENV = originalNodeEnv;
  }

  jest.resetModules();
});

describe("cookieUtils", () => {
  describe("refreshCookieOptions", () => {
    test("should use secure=false in development", () => {
      const { refreshCookieOptions } = loadCookieUtils("development");

      expect(refreshCookieOptions.secure).toBe(false);
    });

    test("should use secure=true in production", () => {
      const { refreshCookieOptions } = loadCookieUtils("production");

      expect(refreshCookieOptions.secure).toBe(true);
    });

    test("should configure HttpOnly and SameSite=Lax", () => {
      const { refreshCookieOptions } = loadCookieUtils("development");

      expect(refreshCookieOptions).toMatchObject({
        httpOnly: true,
        sameSite: "lax",
        path: "/",
      });
    });

    test("should set cookie expiration to 7 days", () => {
      const { refreshCookieOptions } = loadCookieUtils("development");

      expect(refreshCookieOptions.maxAge).toBe(
        7 * 24 * 60 * 60 * 1000
      );
    });
  });

  describe("clearRefreshCookieOptions", () => {
    test("should use secure=true in production", () => {
      const { clearRefreshCookieOptions } = loadCookieUtils("production");

      expect(clearRefreshCookieOptions.secure).toBe(true);
    });

    test("should configure matching cookie attributes", () => {
      const {
        refreshCookieOptions,
        clearRefreshCookieOptions,
      } = loadCookieUtils("development");

      expect(clearRefreshCookieOptions).toMatchObject({
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        path: refreshCookieOptions.path,
      });
    });

    test("should not define maxAge when clearing the cookie", () => {
      const { clearRefreshCookieOptions } = loadCookieUtils("development");

      expect(clearRefreshCookieOptions.maxAge).toBeUndefined();
    });
  });
});
