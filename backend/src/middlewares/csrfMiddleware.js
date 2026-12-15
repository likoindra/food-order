const { allowedOrigins } = require("../config/allowedOrigins");

// const allowedOrigins = [
//   process.env.CLIENT_ORIGIN,
//   "http://localhost:3000",
//   "http://localhost:4173",
//   "http://10.200.27.22:4173",
//   "http://localhost:8080",
//   "https://flexible-concept-weather-liz.trycloudflare.com "
// ].filter(Boolean);

// const validateRequestOrigin = (req, res, next) => {
//   const allowedOrigin = process.env.CLIENT_ORIGIN;

//   if (!allowedOrigin) {
//     console.error("CLIENT_ORIGIN is not configured");

//     return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }

//   const requestOrigin = req.get("Origin");

//   if (!requestOrigin || requestOrigin !== allowedOrigin) {
//     return res.status(403).json({
//       success: false,
//       message: "Invalid request origin",
//     });
//   }

//   next();
// };

// module.exports = {
//   validateRequestOrigin,
// };

const validateRequestOrigin = (req, res, next) => {
  const requestOrigin = req.get("Origin");

  if (!requestOrigin || !allowedOrigins.has(requestOrigin)) {
    return res.status(403).json({
      success: false,
      message: "Invalid request origin",
    });
  }

  next();
};

module.exports = {
  validateRequestOrigin,
};

module.exports = {
  validateRequestOrigin,
};
