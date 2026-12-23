const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const { allowedOrigins } = require("./config/allowedOrigins");

const restaurantRoutes = require("./routes/restaurantRoutes");
const orderRoutes = require("./routes/orderRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");

// const allowedOrigins = [
//   process.env.CLIENT_ORIGIN,
//   "http://localhost:3000",
//   "http://localhost:4173",
//   "http://10.200.27.22:4173",
//   "http://localhost:8080",
//   "https://flexible-concept-weather-liz.trycloudflare.com "
// ].filter(Boolean);

const app = express();

app.use(helmet());

// app.use(
//   cors({
//     origin: allowedOrigins,
//     credentials: true,
//   }),
// );

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "1mb" }));

app.use(cookieParser());

app.use(morgan("dev"));

// app.use(
//   morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"),
// );

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "FoodOrder API is running",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/restaurants", restaurantRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// app.use((error, req, res, next) => {
//   console.error(error);

//   res.status(error.status || 500).json({
//     success: false,
//     message: error.message || "Internal server error"
//   });
// });

// app.use((error, req, res, next) => {
//   console.error(error);

//   if (res.headersSent) {
//     return next(error);
//   }

//   const statusCode = error.statusCode || error.status || 500;

//   const isProduction = process.env.NODE_ENV === "production";

//   const message =
//     statusCode >= 500 && isProduction
//       ? "Internal server error"
//       : error.message || "Internal server error";

//   res.status(statusCode).json({
//     success: false,
//     message: message,
//   });
// });

app.use((error, req, res, next) => {
  console.error("Unhandled application error:", error);

  if (res.headersSent) {
    return next(error);
  }

  const rawStatusCode = error.statusCode || error.status;

  const statusCode =
    Number.isInteger(rawStatusCode) &&
    rawStatusCode >= 400 &&
    rawStatusCode <= 599
      ? rawStatusCode
      : 500;

  const isProduction = process.env.NODE_ENV === "production";

  const message =
    statusCode >= 500 && isProduction
      ? "Internal server error"
      : error.message || "Internal server error";

  return res.status(statusCode).json({
    success: false,
    message,
  });
});

module.exports = app;
