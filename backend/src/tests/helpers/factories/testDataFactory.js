const prisma = require("../../../config/prisma");

async function createTestRestaurant(overrides = {}) {
  return prisma.restaurant.create({
    data: {
      name: "Test Restaurant",
      description: "Restaurant for integration testing",
      category: "Indonesian",
      rating: 4.5,
      deliveryTime: "20-30 min",
      deliveryFee: 10000,
      isActive: true,
      ...overrides,
    },
  });
}

async function createTestMenu(restaurantId, overrides = {}) {
  return prisma.menu.create({
    data: {
      restaurantId,
      name: "Test Menu",
      description: "Menu for integration testing",
      price: 25000,
      isAvailable: true,
      ...overrides,
    },
  });
}

module.exports = {
  createTestRestaurant,
  createTestMenu,
};