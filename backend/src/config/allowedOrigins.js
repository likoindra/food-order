
function normalizeOrigin(value, variableName) {
  const trimmedValue = value.trim();

  try {
    const url = new URL(trimmedValue);

    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    ) {
      throw new Error();
    }

    return url.origin;
  } catch {
    throw new Error(
      `${variableName} contains an invalid origin: ${trimmedValue}`,
    );
  }
}

const productionOrigin = process.env.CLIENT_ORIGIN
  ? normalizeOrigin(process.env.CLIENT_ORIGIN, "CLIENT_ORIGIN")
  : null;

const developmentOrigins =
  process.env.NODE_ENV === "production"
    ? []
    : (process.env.DEV_CLIENT_ORIGINS || "")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
        .map((origin) =>
          normalizeOrigin(origin, "DEV_CLIENT_ORIGINS"),
        );

const allowedOrigins = new Set(
  [productionOrigin, ...developmentOrigins].filter(Boolean),
);

module.exports = {
  allowedOrigins,
};
