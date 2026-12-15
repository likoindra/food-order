
jest.mock("../config/prisma", () => ({
  restaurant: {
    findUnique: jest.fn(),
  },
  menu: {
    findMany: jest.fn(),
  },
  order: {
    create: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
  },
  $transaction: jest.fn(),
}));

const prisma = require("../config/prisma");

const {
  createOrder,
  findOrderById,
  findAllOrders,
} = require("./orderService");

describe("Order Service Unit Tests", () => {
  const mockRestaurant = {
    id: "rest-001",
    name: "Burger House",
    isActive: true,
    deliveryFee: 10000,
  };

  const mockMenus = [
    {
      id: "menu-001",
      name: "Beef Burger",
      price: 50000,
      restaurantId: "rest-001",
      isAvailable: true,
    },
    {
      id: "menu-002",
      name: "French Fries",
      price: 20000,
      restaurantId: "rest-001",
      isAvailable: true,
    },
  ];

  const mockUser = {
    id: "user-001",
    role: "CUSTOMER",
  };

  const mockAdmin = {
    id: "admin-001",
    role: "ADMIN",
  };

  const mockOrderData = {
    userId: "user-001",
    restaurantId: "rest-001",
    customerName: "Test Customer",
    customerPhone: "081234567890",
    customerAddress: "Jakarta",
    items: [
      { menuId: "menu-001", quantity: 2 },
      { menuId: "menu-002", quantity: 1 },
    ],
  };

  const mockCreatedOrder = {
    id: "order-001",
    userId: "user-001",
    restaurantId: "rest-001",
    customerName: "Test Customer",
    subtotal: 120000,
    deliveryFee: 10000,
    total: 130000,
    restaurant: mockRestaurant,
    items: [
      {
        menuId: "menu-001",
        menuName: "Beef Burger",
        price: 50000,
        quantity: 2,
        subtotal: 100000,
      },
      {
        menuId: "menu-002",
        menuName: "French Fries",
        price: 20000,
        quantity: 1,
        subtotal: 20000,
      },
    ],
  };

  let tx;

  beforeEach(() => {
    jest.clearAllMocks();

    tx = {
      restaurant: {
        findUnique: jest.fn(),
      },
      menu: {
        findMany: jest.fn(),
      },
      order: {
        create: jest.fn(),
      },
    };

    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // ==========================================
  // CREATE ORDER
  // ==========================================

  describe("createOrder", () => {
    test("should create an order successfully", async () => {
      tx.restaurant.findUnique.mockResolvedValue(mockRestaurant);
      tx.menu.findMany.mockResolvedValue(mockMenus);
      tx.order.create.mockResolvedValue(mockCreatedOrder);

      prisma.$transaction.mockImplementation(async (callback) => {
        return callback(tx);
      });

      const result = await createOrder(mockOrderData);

      expect(prisma.$transaction).toHaveBeenCalledTimes(1);

      expect(tx.restaurant.findUnique).toHaveBeenCalledWith({
        where: { id: "rest-001" },
      });

      expect(tx.menu.findMany).toHaveBeenCalledWith({
        where: {
          id: {
            in: ["menu-001", "menu-002"],
          },
          restaurantId: "rest-001",
          isAvailable: true,
        },
      });

      expect(tx.order.create).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockCreatedOrder);
    });

    test("should throw 404 when restaurant does not exist", async () => {
      tx.restaurant.findUnique.mockResolvedValue(null);

      prisma.$transaction.mockImplementation(async (callback) => {
        return callback(tx);
      });

      await expect(createOrder(mockOrderData)).rejects.toMatchObject({
        message: "Restaurant not found or inactive",
        status: 404,
      });

      expect(tx.menu.findMany).not.toHaveBeenCalled();
      expect(tx.order.create).not.toHaveBeenCalled();
    });

    test("should throw 404 when restaurant is inactive", async () => {
      tx.restaurant.findUnique.mockResolvedValue({
        ...mockRestaurant,
        isActive: false,
      });

      prisma.$transaction.mockImplementation(async (callback) => {
        return callback(tx);
      });

      await expect(createOrder(mockOrderData)).rejects.toMatchObject({
        message: "Restaurant not found or inactive",
        status: 404,
      });

      expect(tx.order.create).not.toHaveBeenCalled();
    });

    test("should throw 400 when one or more menus are invalid or unavailable", async () => {
      tx.restaurant.findUnique.mockResolvedValue(mockRestaurant);

      // Database hanya mengembalikan satu menu,
      // padahal request berisi dua menu berbeda.
      tx.menu.findMany.mockResolvedValue([mockMenus[0]]);

      prisma.$transaction.mockImplementation(async (callback) => {
        return callback(tx);
      });

      await expect(createOrder(mockOrderData)).rejects.toMatchObject({
        message: "One or more menu items are invalid or unavailable",
        status: 400,
      });

      expect(tx.order.create).not.toHaveBeenCalled();
    });

    test("should aggregate duplicate menu items", async () => {
      const orderData = {
        ...mockOrderData,
        items: [
          { menuId: "menu-001", quantity: 2 },
          { menuId: "menu-001", quantity: 3 },
        ],
      };

      tx.restaurant.findUnique.mockResolvedValue(mockRestaurant);
      tx.menu.findMany.mockResolvedValue([mockMenus[0]]);
      tx.order.create.mockResolvedValue(mockCreatedOrder);

      prisma.$transaction.mockImplementation(async (callback) => {
        return callback(tx);
      });

      await createOrder(orderData);

      expect(tx.menu.findMany).toHaveBeenCalledWith({
        where: {
          id: {
            in: ["menu-001"],
          },
          restaurantId: "rest-001",
          isAvailable: true,
        },
      });

      expect(tx.order.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            subtotal: 250000,
            total: 260000,
            items: {
              create: [
                {
                  menuId: "menu-001",
                  menuName: "Beef Burger",
                  price: 50000,
                  quantity: 5,
                  subtotal: 250000,
                },
              ],
            },
          }),
        }),
      );
    });

    test("should calculate totals using database menu prices", async () => {
      const orderData = {
        ...mockOrderData,
        items: [
          {
            menuId: "menu-001",
            quantity: 2,
            price: 1,
          },
        ],
      };

      tx.restaurant.findUnique.mockResolvedValue(mockRestaurant);
      tx.menu.findMany.mockResolvedValue([mockMenus[0]]);
      tx.order.create.mockResolvedValue(mockCreatedOrder);

      prisma.$transaction.mockImplementation(async (callback) => {
        return callback(tx);
      });

      await createOrder(orderData);

      expect(tx.order.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            subtotal: 100000,
            deliveryFee: 10000,
            total: 110000,
          }),
        }),
      );
    });
  });

  // ==========================================
  // FIND ORDER BY ID
  // ==========================================

  describe("findOrderById", () => {
    test("should find an order belonging to the customer", async () => {
      prisma.order.findFirst.mockResolvedValue(mockCreatedOrder);

      const result = await findOrderById("order-001", mockUser);

      expect(prisma.order.findFirst).toHaveBeenCalledWith({
        where: {
          id: "order-001",
          userId: "user-001",
        },
        include: {
          restaurant: true,
          items: true,
        },
      });

      expect(result).toEqual(mockCreatedOrder);
    });

    test("should allow admin to find any order", async () => {
      prisma.order.findFirst.mockResolvedValue(mockCreatedOrder);

      const result = await findOrderById("order-001", mockAdmin);

      expect(prisma.order.findFirst).toHaveBeenCalledWith({
        where: {
          id: "order-001",
        },
        include: {
          restaurant: true,
          items: true,
        },
      });

      expect(result).toEqual(mockCreatedOrder);
    });

    test("should throw 404 when order is not found", async () => {
      prisma.order.findFirst.mockResolvedValue(null);

      await expect(
        findOrderById("order-unknown", mockUser),
      ).rejects.toMatchObject({
        message: "Order not found",
        status: 404,
      });
    });
  });

  // ==========================================
  // FIND ALL ORDERS
  // ==========================================

  describe("findAllOrders", () => {
    test("should return paginated orders for customer", async () => {
      const mockOrders = [mockCreatedOrder];

      prisma.order.findMany.mockResolvedValue(mockOrders);
      prisma.order.count.mockResolvedValue(25);

      prisma.$transaction.mockResolvedValue([mockOrders, 25]);

      const result = await findAllOrders({
        page: 1,
        limit: 10,
        user: mockUser,
      });

      expect(prisma.order.findMany).toHaveBeenCalledWith({
        where: {
          userId: "user-001",
        },
        skip: 0,
        take: 10,
        include: {
          restaurant: true,
          items: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      expect(prisma.order.count).toHaveBeenCalledWith({
        where: {
          userId: "user-001",
        },
      });

      expect(result).toEqual({
        data: mockOrders,
        pagination: {
          page: 1,
          limit: 10,
          totalItems: 25,
          totalPages: 3,
        },
      });
    });

    test("should allow admin to retrieve all orders", async () => {
      const mockOrders = [mockCreatedOrder];

      prisma.order.findMany.mockResolvedValue(mockOrders);
      prisma.order.count.mockResolvedValue(1);
      prisma.$transaction.mockResolvedValue([mockOrders, 1]);

      await findAllOrders({
        page: 1,
        limit: 10,
        user: mockAdmin,
      });

      expect(prisma.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {},
        }),
      );

      expect(prisma.order.count).toHaveBeenCalledWith({
        where: {},
      });
    });

    test("should calculate skip correctly for the second page", async () => {
      prisma.order.findMany.mockResolvedValue([]);
      prisma.order.count.mockResolvedValue(25);
      prisma.$transaction.mockResolvedValue([[], 25]);

      await findAllOrders({
        page: 2,
        limit: 10,
        user: mockUser,
      });

      expect(prisma.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 10,
          take: 10,
        }),
      );
    });

    test("should return zero total pages when there are no orders", async () => {
      prisma.order.findMany.mockResolvedValue([]);
      prisma.order.count.mockResolvedValue(0);
      prisma.$transaction.mockResolvedValue([[], 0]);

      const result = await findAllOrders({
        page: 1,
        limit: 10,
        user: mockUser,
      });

      expect(result.pagination).toEqual({
        page: 1,
        limit: 10,
        totalItems: 0,
        totalPages: 0,
      });
    });
  });
});
