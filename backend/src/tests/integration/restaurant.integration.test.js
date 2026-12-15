const request = require("supertest");

const app = require("../../app");
const prisma = require("../../config/prisma");

const {
  assertTestDatabase,
} = require("../helpers/testDatabaseGuard");

const {
  cleanupTestDatabase,
} = require("../helpers/cleanupTestDatabase");

const {
  createTestRestaurant,
  createTestMenu,
} = require("../helpers/factories/testDataFactory");

describe("Restaurant API Integration Tests", () => {
  let restaurant;

  beforeAll(async () => {
    assertTestDatabase();
    await prisma.$connect();
  });

  beforeEach(async () => {
    await cleanupTestDatabase();

    restaurant = await createTestRestaurant({
      name: "Integration Test Restaurant",
    });

    await createTestMenu(restaurant.id, {
      name: "Available Menu",
      price: 25000,
      isAvailable: true,
    });

    await createTestMenu(restaurant.id, {
      name: "Unavailable Menu",
      price: 30000,
      isAvailable: false,
    });
  });

  afterAll(async () => {
    await cleanupTestDatabase();
    await prisma.$disconnect();
  });

  describe("GET /api/restaurants", () => {
    it("should return active restaurants", async () => {
      const response = await request(app)
        .get("/api/restaurants")
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);

      expect(
        response.body.data.some(
          (item) => item.id === restaurant.id
        )
      ).toBe(true);
    });

    it("should not return inactive restaurants", async () => {
      const inactiveRestaurant = await createTestRestaurant({
        name: "Inactive Restaurant",
        isActive: false,
      });

      const response = await request(app)
        .get("/api/restaurants")
        .expect(200);

      const restaurantIds = response.body.data.map(
        (item) => item.id
      );

      expect(restaurantIds).not.toContain(
        inactiveRestaurant.id
      );
    });

    it("should only return available menus", async () => {
      const response = await request(app)
        .get("/api/restaurants")
        .expect(200);

      const result = response.body.data.find(
        (item) => item.id === restaurant.id
      );

      expect(result).toBeDefined();

      expect(
        result.menus.some(
          (menu) => menu.name === "Available Menu"
        )
      ).toBe(true);

      expect(
        result.menus.some(
          (menu) => menu.name === "Unavailable Menu"
        )
      ).toBe(false);
    });
  });

  describe("GET /api/restaurants/:id", () => {
    it("should return restaurant details", async () => {
      const response = await request(app)
        .get(`/api/restaurants/${restaurant.id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(restaurant.id);
      expect(response.body.data.name).toBe(
        "Integration Test Restaurant"
      );
    });

    it("should only return available menus", async () => {
      const response = await request(app)
        .get(`/api/restaurants/${restaurant.id}`)
        .expect(200);

      expect(
        response.body.data.menus.some(
          (menu) => menu.name === "Available Menu"
        )
      ).toBe(true);

      expect(
        response.body.data.menus.some(
          (menu) => menu.name === "Unavailable Menu"
        )
      ).toBe(false);
    });

    it("should return 404 when restaurant does not exist", async () => {
      const response = await request(app)
        .get("/api/restaurants/non-existent-restaurant-id")
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });
});