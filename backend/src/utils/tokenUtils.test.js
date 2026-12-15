
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} = require("./tokenUtils");

describe("tokenUtils", () => {
  const mockUser = {
    id: "user-test-001",
    role: "CUSTOMER",
  };

  beforeEach(() => {
    process.env.JWT_ACCESS_SECRET =
      "test_access_secret_12345678901234567890";

    process.env.JWT_REFRESH_SECRET =
      "test_refresh_secret_12345678901234567890";

    process.env.JWT_ACCESS_EXPIRES_IN = "15m";
    process.env.JWT_REFRESH_EXPIRES_IN = "7d";
  });

  describe("generateAccessToken", () => {
    test("should generate a valid JWT access token", () => {
      const token = generateAccessToken(mockUser);

      expect(typeof token).toBe("string");
      expect(token.split(".")).toHaveLength(3);

      const decoded = jwt.verify(
        token,
        process.env.JWT_ACCESS_SECRET
      );

      expect(decoded.userId).toBe(mockUser.id);
      expect(decoded.role).toBe(mockUser.role);
    });

    test("should use HS256 algorithm", () => {
      const token = generateAccessToken(mockUser);
      const decoded = jwt.decode(token, { complete: true });

      expect(decoded.header.alg).toBe("HS256");
    });

    test("should use the configured expiration time", () => {
      const token = generateAccessToken(mockUser);

      const decoded = jwt.verify(
        token,
        process.env.JWT_ACCESS_SECRET
      );

      expect(decoded.exp - decoded.iat).toBe(15 * 60);
    });

    test("should reject verification with an incorrect secret", () => {
      const token = generateAccessToken(mockUser);

      expect(() =>
        jwt.verify(token, "incorrect_secret")
      ).toThrow();
    });
  });

  describe("generateRefreshToken", () => {
    test("should generate a valid JWT refresh token", () => {
      const token = generateRefreshToken(mockUser);

      expect(typeof token).toBe("string");
      expect(token.split(".")).toHaveLength(3);

      const decoded = jwt.verify(
        token,
        process.env.JWT_REFRESH_SECRET
      );

      expect(decoded.userId).toBe(mockUser.id);
      expect(decoded.tokenId).toEqual(expect.any(String));
    });

    test("should generate a unique tokenId for every refresh token", () => {
      const firstToken = generateRefreshToken(mockUser);
      const secondToken = generateRefreshToken(mockUser);

      const firstDecoded = jwt.verify(
        firstToken,
        process.env.JWT_REFRESH_SECRET
      );

      const secondDecoded = jwt.verify(
        secondToken,
        process.env.JWT_REFRESH_SECRET
      );

      expect(firstDecoded.tokenId).not.toBe(
        secondDecoded.tokenId
      );
    });

    test("should use HS256 algorithm", () => {
      const token = generateRefreshToken(mockUser);
      const decoded = jwt.decode(token, { complete: true });

      expect(decoded.header.alg).toBe("HS256");
    });

    test("should use the configured expiration time", () => {
      const token = generateRefreshToken(mockUser);

      const decoded = jwt.verify(
        token,
        process.env.JWT_REFRESH_SECRET
      );

      expect(decoded.exp - decoded.iat).toBe(7 * 24 * 60 * 60);
    });

    test("should reject verification with an incorrect secret", () => {
      const token = generateRefreshToken(mockUser);

      expect(() =>
        jwt.verify(token, "incorrect_secret")
      ).toThrow();
    });
  });

  describe("hashToken", () => {
    test("should generate a SHA-256 hash", () => {
      const token = "sample-refresh-token";

      const result = hashToken(token);

      const expected = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

      expect(result).toBe(expected);
    });

    test("should return a 64-character hexadecimal string", () => {
      const result = hashToken("sample-refresh-token");

      expect(result).toMatch(/^[a-f0-9]{64}$/);
    });

    test("should generate the same hash for the same input", () => {
      const token = "sample-refresh-token";

      expect(hashToken(token)).toBe(hashToken(token));
    });

    test("should generate different hashes for different inputs", () => {
      expect(hashToken("token-one")).not.toBe(
        hashToken("token-two")
      );
    });
  });
});
