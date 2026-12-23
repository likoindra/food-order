const { registerSchema, loginSchema } = require("../validators/authValidator");

const authService = require("../services/authService");
const {
  refreshCookieOptions,
  clearRefreshCookieOptions,
} = require("../utils/cookieUtils");

const register = async (req, res, next) => {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const user = await authService.registerUser(validation.data);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    // console.error("Register error:", error.message);

    // return res.status(error.statusCode || 500).json({
    //   success: false,
    //   message:
    //     error.statusCode === 409 ? error.message : "Failed to register user",
    // });
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const result = await authService.loginUser(validation.data);

    const { refreshToken, refreshTokenExpiresAt, ...responseData } = result;
    
    res.cookie("refreshToken", refreshToken, refreshCookieOptions);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: responseData,
    });
  } catch (error) {
    // console.error("Login error:", error.message);

    // return res.status(error.statusCode || 500).json({
    //   success: false,
    //   message:
    //     error.statusCode === 401 || error.statusCode === 403
    //       ? error.message
    //       : "Failed to login",
    // });
    return next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    await authService.logoutUser(refreshToken);

    // console.log(refreshToken, 'Refresh token to be cleared');

    // Clear cookie when logging out
    res.clearCookie("refreshToken", clearRefreshCookieOptions);

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    // console.error("Logout error:", error.message);

    // return res.status(500).json({
    //   success: false,
    //   message: "Failed to logout",
    // });
    return next(error);
  }
};

const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Authenticated user retrieved successfully",
    data: {
      user: req.user,
    },
  });
};

// const refresh = async (req, res) => {
//   try {
//     const refreshToken = req.cookies.refreshToken;

//     if (!refreshToken) {
//       return res.status(401).json({
//         success: faslse,
//         message: "Refresh token is required",
//       });
//     }

//     const result = authService.refreshAccessToken(refreshToken);

//     const {
//       refreshToken: newRefreshToken,
//       refreshTokenExpiresAt,
//       ...responseData
//     } = result;

//     return res.status(200).json({
//       success: true,
//       message: "Access token refreshed successfully",
//       data: responseData,
//     });
//   } catch {
//     console.error("Refresh token error:", error.message);

//     return res.status(error.statusCode || 500).json({
//       success: false,
//       message:
//         error.statusCode === 401 || error.statusCode === 403
//           ? error.message
//           : "Failed to refresh access token",
//     });
//   }
// };

const refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      const error = new Error("Refresh token is required");
      error.statusCode = 401;
      throw error;
    }

    const result = await authService.refreshAccessToken(refreshToken);

    // Set new reresh token in the cookie
    res.cookie(
      "refreshToken",
      result.refreshToken,
      refreshCookieOptions,
    );

    return res.status(200).json({
      success: true,
      message: "Access token refreshed successfully",
      data: {
        user: result.user,
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  refresh,
  logout,
};
