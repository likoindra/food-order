// function assertTestDatabase() {
//   if (process.env.NODE_ENV !== "test") {
//     throw new Error(
//       "Integration tests can only run in NODE_ENV=test"
//     );
//   }

//   const databaseUrl = process.env.DATABASE_URL;

//   if (!databaseUrl) {
//     throw new Error("DATABASE_URL is required");
//   }

//   let parsedUrl;

//   try {
//     parsedUrl = new URL(databaseUrl);
//   } catch {
//     throw new Error("Invalid DATABASE_URL");
//   }

//   const databaseName = parsedUrl.pathname.replace("/", "");

//   if (!databaseName.toLowerCase().includes("test")) {
//     throw new Error(
//       "Unsafe database connection: database name must contain 'test'"
//     );
//   }
// }

// module.exports = { assertTestDatabase };

function assertTestDatabase() {
  if (process.env.NODE_ENV !== "test") {
    throw new Error("Integration tests can only run in NODE_ENV=test");
  }

  const databaseUrl = process.env.DATABASE_URL;
  const expectedHost = process.env.TEST_DATABASE_HOST;
  const expectedDatabase = process.env.TEST_DATABASE_NAME;

  if (!databaseUrl || !expectedHost || !expectedDatabase) {
    throw new Error("Test database configuration is incomplete");
  }

  let parsedUrl;

  try {
    parsedUrl = new URL(databaseUrl);
  } catch {
    throw new Error("Invalid DATABASE_URL");
  }

  const actualHost = parsedUrl.hostname;
  const actualDatabase = parsedUrl.pathname.replace(/^\/+/, "");

  if (actualHost !== expectedHost || actualDatabase !== expectedDatabase) {
    throw new Error(
      "Unsafe database connection: database does not match the configured test database",
    );
  }
}

module.exports = { assertTestDatabase };
