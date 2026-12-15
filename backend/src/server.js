const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
});

// valiadate evironment variables
const validateEnvironment = require("./config/env");

try {
  validateEnvironment();
  console.log("Environment variables validated successfully");
} catch (error) {
  console.error("Environment variable validation failed:", error.message);
  process.exit(1);
}

const app = require("./app");

const PORT = process.env.PORT || 4000;

app.listen(PORT, "0.0.0.0",() => {
  console.log(`FoodOrder API running on port ${PORT}`);
});
