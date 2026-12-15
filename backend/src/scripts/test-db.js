const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../../.env"),
});

const prisma = require("../config/prisma");

async function main() {
  try {
    await prisma.$connect();

    console.log("Database connected successfully!");

    const result = await prisma.$queryRaw`SELECT NOW()`;

    console.log("Database server time:", result[0].now);
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();