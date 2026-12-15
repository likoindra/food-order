const request = require("supertest");
const { randomUUID } = require("crypto");

const app = require("../../app");
const prisma = require("../../config/prisma");

const { generateAccessToken } = require("../../utils/tokenUtils");

const { assertTestDatabase } = require("../helpers/testDatabaseGuard");
const { cleanupTestDatabase } = require("../helpers/cleanupTestDatabase");
const {
  createTestRestaurant,
  createTestMenu,
} = require("../helpers/factories/testDataFactory");

describe("Order API Integration Tests", () => {
  let testUser;
  let accessToken;
  let restaurant;
  let menu;
  let secondMenu;

  const getAuthRequest = () => ({
    Authorization: `Bearer ${accessToken}`,
  });

  const validOrderPayload = (overrides = {}) => ({
    restaurantId: restaurant.id,
    customerName: "Integration Test Customer",
    customerPhone: "081234567890",
    customerAddress: "Test Address, Jakarta",
    items: [
      {
        menuId: menu.id,
        quantity: 2,
      },
    ],
    ...overrides,
  });

  async function createOrderViaApi(payload = validOrderPayload()) {
    return request(app)
      .post("/api/orders")
      .set(getAuthRequest())
      .send(payload);
  }

  beforeAll(async () => {
    assertTestDatabase();
    await prisma.$connect();
  });

  beforeEach(async () => {
    await cleanupTestDatabase();

    // Create authenticated test user
    testUser = await prisma.user.create({
      data: {
        name: "Integration Test User",
        email: `integration-${randomUUID()}@foodorder.test`,
        passwordHash: "test-password-hash",
        role: "CUSTOMER",
        isActive: true,
      },
    });

    accessToken = generateAccessToken(testUser);

    // Create restaurant and menus
    restaurant = await createTestRestaurant();

    menu = await createTestMenu(restaurant.id, {
      name: "Test Burger",
      price: 25000,
    });

    secondMenu = await createTestMenu(restaurant.id, {
      name: "Test Drink",
      price: 15000,
    });
  });

  afterAll(async () => {
    await cleanupTestDatabase();
    await prisma.$disconnect();
  });

  // ==========================================
  // POST /api/orders
  // ==========================================

  describe("POST /api/orders", () => {
    it("should create an order successfully", async () => {
      const response = await createOrderViaApi();

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();

      expect(response.body.data.customerName).toBe(
        "Integration Test Customer",
      );

      expect(response.body.data.userId).toBe(testUser.id);
      expect(response.body.data.restaurantId).toBe(restaurant.id);
      expect(response.body.data.status).toBe("PENDING");

      expect(response.body.data.items).toHaveLength(1);
    });

    it("should calculate subtotal, delivery fee, and total correctly", async () => {
      const response = await createOrderViaApi();

      expect(response.status).toBe(201);

      // 25,000 x 2 = 50,000
      // Delivery fee = 10,000
      // Total = 60,000
      expect(response.body.data.subtotal).toBe(50000);
      expect(response.body.data.deliveryFee).toBe(10000);
      expect(response.body.data.total).toBe(60000);
    });

    it("should create an order with multiple menu items", async () => {
      const response = await createOrderViaApi({
        ...validOrderPayload(),
        items: [
          { menuId: menu.id, quantity: 2 },
          { menuId: secondMenu.id, quantity: 1 },
        ],
      });

      expect(response.status).toBe(201);
      expect(response.body.data.items).toHaveLength(2);
      expect(response.body.data.subtotal).toBe(65000);
      expect(response.body.data.total).toBe(75000);
    });

    it("should use menu prices from the database instead of client prices", async () => {
      const response = await createOrderViaApi({
        ...validOrderPayload(),
        items: [
          {
            menuId: menu.id,
            quantity: 2,
            price: 1,
          },
        ],
      });

      expect(response.status).toBe(201);

      expect(response.body.data.items[0].price).toBe(25000);
      expect(response.body.data.subtotal).toBe(50000);
    });

    it("should aggregate duplicate menu items", async () => {
      const response = await createOrderViaApi({
        ...validOrderPayload(),
        items: [
          { menuId: menu.id, quantity: 2 },
          { menuId: menu.id, quantity: 3 },
        ],
      });

      expect(response.status).toBe(201);
      expect(response.body.data.items).toHaveLength(1);

      expect(response.body.data.items[0].quantity).toBe(5);
      expect(response.body.data.items[0].subtotal).toBe(125000);
      expect(response.body.data.subtotal).toBe(125000);
      expect(response.body.data.total).toBe(135000);
    });

    it("should persist the order and its items in the database", async () => {
      const response = await createOrderViaApi();

      expect(response.status).toBe(201);

      const savedOrder = await prisma.order.findUnique({
        where: {
          id: response.body.data.id,
        },
        include: {
          items: true,
        },
      });

      expect(savedOrder).not.toBeNull();
      expect(savedOrder.userId).toBe(testUser.id);
      expect(savedOrder.items).toHaveLength(1);
      expect(savedOrder.items[0].menuId).toBe(menu.id);
    });

    it("should reject an order with a non-existing restaurant", async () => {
      const response = await createOrderViaApi({
        ...validOrderPayload(),
        restaurantId: "non-existing-restaurant",
      });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it("should reject an order from an inactive restaurant", async () => {
      await prisma.restaurant.update({
        where: { id: restaurant.id },
        data: { isActive: false },
      });

      const response = await createOrderViaApi();

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it("should reject a menu belonging to another restaurant", async () => {
      const anotherRestaurant = await createTestRestaurant({
        name: "Another Test Restaurant",
      });

      const anotherMenu = await createTestMenu(anotherRestaurant.id);

      const response = await createOrderViaApi({
        ...validOrderPayload(),
        items: [{ menuId: anotherMenu.id, quantity: 1 }],
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it("should reject an unavailable menu", async () => {
      await prisma.menu.update({
        where: { id: menu.id },
        data: { isAvailable: false },
      });

      const response = await createOrderViaApi();

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it("should reject a non-existing menu", async () => {
      const response = await createOrderViaApi({
        ...validOrderPayload(),
        items: [
          {
            menuId: "non-existing-menu",
            quantity: 1,
          },
        ],
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it("should reject an invalid quantity", async () => {
      const response = await createOrderViaApi({
        ...validOrderPayload(),
        items: [
          {
            menuId: menu.id,
            quantity: 0,
          },
        ],
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe("Invalid order data");
    });

    it("should reject a decimal quantity", async () => {
      const response = await createOrderViaApi({
        ...validOrderPayload(),
        items: [
          {
            menuId: menu.id,
            quantity: 1.5,
          },
        ],
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe("Invalid order data");
    });

    it("should reject an order without items", async () => {
      const response = await createOrderViaApi({
        ...validOrderPayload(),
        items: [],
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe("Invalid order data");
    });

    it("should reject a request without authentication", async () => {
      const response = await request(app)
        .post("/api/orders")
        .send(validOrderPayload());

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  // ==========================================
  // GET /api/orders
  // ==========================================

  describe("GET /api/orders", () => {
    it("should return an empty order list when no orders exist", async () => {
      const response = await request(app)
        .get("/api/orders")
        .set(getAuthRequest());

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual([]);
      expect(response.body.pagination.totalItems).toBe(0);
    });

    it("should return the authenticated user's orders", async () => {
      await createOrderViaApi();
      await createOrderViaApi();

      const response = await request(app)
        .get("/api/orders")
        .set(getAuthRequest());

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);

      response.body.data.forEach((order) => {
        expect(order.userId).toBe(testUser.id);
      });
    });

    it("should support pagination correctly", async () => {
      await createOrderViaApi();
      await createOrderViaApi();
      await createOrderViaApi();

      const response = await request(app)
        .get("/api/orders?page=1&limit=2")
        .set(getAuthRequest());

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(2);

      expect(response.body.pagination).toEqual({
        page: 1,
        limit: 2,
        totalItems: 3,
        totalPages: 2,
      });
    });

    it("should reject invalid pagination parameters", async () => {
      const response = await request(app)
        .get("/api/orders?page=0&limit=10")
        .set(getAuthRequest());

      expect(response.status).toBe(400);
      expect(response.body.message).toBe(
        "Invalid pagination parameters",
      );
    });

    it("should reject a limit greater than 100", async () => {
      const response = await request(app)
        .get("/api/orders?page=1&limit=101")
        .set(getAuthRequest());

      expect(response.status).toBe(400);
    });

    it("should reject a request without authentication", async () => {
      const response = await request(app).get("/api/orders");

      expect(response.status).toBe(401);
    });
  });

  // ==========================================
  // GET /api/orders/:orderId
  // ==========================================

  describe("GET /api/orders/:orderId", () => {
    it("should return order details successfully", async () => {
      const createResponse = await createOrderViaApi();
      const orderId = createResponse.body.data.id;

      const response = await request(app)
        .get(`/api/orders/${orderId}`)
        .set(getAuthRequest());

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(orderId);
      expect(response.body.data.items).toHaveLength(1);
      expect(response.body.data.restaurant.id).toBe(restaurant.id);
    });

    it("should return 404 when the order does not exist", async () => {
      const response = await request(app)
        .get("/api/orders/non-existing-order")
        .set(getAuthRequest());

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Order not found");
    });

    it("should not allow a customer to access another user's order", async () => {
      const createResponse = await createOrderViaApi();
      const orderId = createResponse.body.data.id;

      const anotherUser = await prisma.user.create({
        data: {
          name: "Another Test User",
          email: `another-${randomUUID()}@foodorder.test`,
          passwordHash: "test-password-hash",
          role: "CUSTOMER",
          isActive: true,
        },
      });

      const anotherUserToken = generateAccessToken(anotherUser);

      const response = await request(app)
        .get(`/api/orders/${orderId}`)
        .set("Authorization", `Bearer ${anotherUserToken}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Order not found");
    });

    it("should reject a request without authentication", async () => {
      const response = await request(app).get(
        "/api/orders/non-existing-order",
      );

      expect(response.status).toBe(401);
    });
  });
});