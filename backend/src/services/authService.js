const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");
const {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} = require("../utils/tokenUtils");

const SALT_ROUNDS = 12;

const registerUser = async ({ name, email, password, phone }) => {
  // Check whether email is already registered
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    const error = new Error("Email is already registered");
    error.statusCode = 409;
    throw error;
  }

  // Hash password before saving to database
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        phone: phone || null,
        role: "CUSTOMER",
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });

    return user;
  } catch (error) {
    if (error.code === "P2002") {
      const conflictError = new Error("Email is already registered");
      conflictError.statusCode = 409;
      throw conflictError;
    }

    throw error;
  }

  // const user = await prisma.user.create({
  //   data: {
  //     name,
  //     email,
  //     passwordHash,
  //     phone: phone || null,
  //     role: "CUSTOMER",
  //   },
  //   select: {
  //     id: true,
  //     name: true,
  //     email: true,
  //     phone: true,
  //     role: true,
  //     createdAt: true,
  //   },
  // });

  // return user;
};

const loginUser = async ({ email, password }) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  // Use the same error for unknown email and incorrect password
  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  if (!user.isActive) {
    const error = new Error("Account is inactive");
    error.statusCode = 403;
    throw error;
  }

  if (!process.env.JWT_ACCESS_SECRET) {
    throw new Error("JWT_ACCESS_SECRET is not configured");
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  const tokenHash = hashToken(refreshToken);
  const expiresAt = getTokenExpiration(refreshToken);

  await prisma.refreshToken.create({
    data: {
      tokenHash,
      userId: user.id,
      expiresAt,
    },
  });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
    accessToken,
    refreshToken,
    refreshTokenExpiresAt: expiresAt,
  };

  //   const accessToken = jwt.sign(
  //     {
  //       userId: user.id,
  //       role: user.role,
  //     },
  //     process.env.JWT_ACCESS_SECRET,
  //     {
  //       expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
  //     },
  //   );

  //   return {
  //     user: {
  //       id: user.id,
  //       name: user.name,
  //       email: user.email,
  //       phone: user.phone,
  //       role: user.role,
  //     },
  //     accessToken,
  //   };
};

const logoutUser = async (token) => {
  if (!token) return;

  const tokenHash = hashToken(token);

  await prisma.refreshToken.updateMany({
    where: {
      tokenHash,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
};

// Calculate token expires
const getTokenExpiration = (token) => {
  const decoded = jwt.decode(token);

  // if (!decoded.exp) {
  //   throw new Error("Invalid refresh token");
  // }
  if (!decoded?.exp) {
    const error = new Error("Invalid refresh token");
    error.statusCode = 401;
    throw error;
  }

  return new Date(decoded.exp * 1000);
};

const refreshAccessToken = async (token) => {
  if (!process.env.JWT_REFRESH_SECRET) {
    throw new Error("JWT_REFRESH_SECRET is not configured");
  }

  let decoded;

  try {
    // decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET, {
      algorithms: ["HS256"],
    });
  } catch (error) {
    const authError = new Error(
      error.name === "TokenExpiredError"
        ? "Refresh token has expired"
        : "Invalid refresh token",
    );

    authError.statusCode = 401;
    throw authError;
  }

  // Check token is valid
  if (!decoded.userId || !decoded.tokenId) {
    const error = new Error("Invalid refresh token payload");
    error.statusCode = 401;
    throw error;
  }

  const oldTokenHash = hashToken(token);

  // Find refresh token in database
  const storedToken = await prisma.refreshToken.findUnique({
    where: {
      tokenHash: oldTokenHash,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
        },
      },
    },
  });

  // validate token
  if (
    !storedToken ||
    storedToken.revokedAt ||
    storedToken.expiresAt <= new Date() ||
    storedToken.user.id !== decoded.userId
  ) {
    const error = new Error("Refresh token is invalid or revoked");
    error.statusCode = 401;
    throw error;
  }

  // Check if user is active
  if (!storedToken.user.isActive) {
    const error = new Error("Account is inactive");
    error.statusCode = 403;
    throw error;
  }

  const newRefreshToken = generateRefreshToken(storedToken.user);

  const newTokenHash = hashToken(newRefreshToken);

  const newExpiresAt = getTokenExpiration(newRefreshToken);

  const newAccessToken = generateAccessToken(storedToken.user);

  const newTokenRecord = await prisma.$transaction(async (tx) => {
    const revokeResult = await tx.refreshToken.updateMany({
      where: {
        id: storedToken.id,
        revokedAt: null,
        expiresAt: {
          gt: new Date(),
        },
      },
      data: {
        revokedAt: new Date(),
      },
    });

    if (revokeResult.count !== 1) {
      const error = new Error("Refresh token is invalid or revoked");
      error.statusCode = 401;
      throw error;
    }

    return tx.refreshToken.create({
      data: {
        tokenHash: newTokenHash,
        userId: storedToken.userId,
        expiresAt: newExpiresAt,
      },
    });
  });

  return {
    user: {
      id: storedToken.user.id,
      name: storedToken.user.name,
      email: storedToken.user.email,
      phone: storedToken.user.phone,
      role: storedToken.user.role,
    },
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    refreshTokenExpiresAt: newTokenRecord.expiresAt,
  };
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
};
