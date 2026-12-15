
const requiredEnvVariables = [
  "DATABASE_URL",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
  "CLIENT_ORIGIN",
];

const validateOrigin = (value, variableName) => {
  try {
    const url = new URL(value.trim());

    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    ) {
      throw new Error();
    }
  } catch {
    throw new Error(
      `${variableName} must be a valid HTTP or HTTPS origin`
    );
  }
};

const validateEnvironment = () => {
  const missingVariables = requiredEnvVariables.filter(
    (variable) => !process.env[variable]
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVariables.join(", ")}`
    );
  }

  if (process.env.JWT_ACCESS_SECRET.length < 32) {
    throw new Error("JWT_ACCESS_SECRET must be at least 32 characters");
  }

  if (process.env.JWT_REFRESH_SECRET.length < 32) {
    throw new Error("JWT_REFRESH_SECRET must be at least 32 characters");
  }

  if (process.env.JWT_ACCESS_SECRET === process.env.JWT_REFRESH_SECRET) {
    throw new Error("Access and refresh secrets must be different");
  }

  validateOrigin(process.env.CLIENT_ORIGIN, "CLIENT_ORIGIN");

  if (process.env.NODE_ENV !== "production") {
    const developmentOrigins = (
      process.env.DEV_CLIENT_ORIGINS || ""
    )
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);

    developmentOrigins.forEach((origin) => {
      validateOrigin(origin, "DEV_CLIENT_ORIGINS");
    });
  }

  const port = Number(process.env.PORT || 4000);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid port number");
  }
};

module.exports = validateEnvironment;
