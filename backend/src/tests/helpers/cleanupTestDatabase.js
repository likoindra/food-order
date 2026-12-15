const prisma = require("../../config/prisma");

const cleanupTestDatabase = async () => {
  await prisma.refreshToken.deleteMany();

  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();

  await prisma.menu.deleteMany();
  await prisma.restaurant.deleteMany();

  await prisma.user.deleteMany();
};

module.exports = { cleanupTestDatabase };
