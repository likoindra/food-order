
jest.mock("../config/prisma", () => ({
  restaurant: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
  },
}));

const prisma = require("../config/prisma");

const {
  findAll,
  findById,
} = require("./restaurantService");

describe("Restaurant Service Unit Tests", () => {
  const mockRestaurants = [
    {
      id: "rest-001",
      name: "Burger House",
      isActive: true,
      menus: [
        {
          id: "menu-001",
          name: "Classic Burger",
          price: 45000,
          isAvailable: true,
        },
      ],
    },
    {
      id: "rest-002",
      name: "Sushi Corner",
      isActive: true,
      menus: [
        {
          id: "menu-003",
          name: "Salmon Sushi",
          price: 55000,
          isAvailable: true,
        },
      ],
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================
  // FIND ALL RESTAURANTS
  // ==========================================

  describe("findAll", () => {
    test("should retrieve all active restaurants", async () => {
      prisma.restaurant.findMany.mockResolvedValue(mockRestaurants);

      const result = await findAll();

      expect(prisma.restaurant.findMany).toHaveBeenCalledWith({
        where: {
          isActive: true,
        },
        include: {
          menus: {
            where: {
              isAvailable: true,
            },
          },
        },
        orderBy: {
          name: "asc",
        },
      });

      expect(result).toEqual(mockRestaurants);
      expect(result).toHaveLength(2);
    });

    test("should return an empty array when no active restaurants exist", async () => {
      prisma.restaurant.findMany.mockResolvedValue([]);

      const result = await findAll();

      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });

    test("should only include available menus in the query", async () => {
      prisma.restaurant.findMany.mockResolvedValue(mockRestaurants);

      await findAll();

      expect(prisma.restaurant.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          include: {
            menus: {
              where: {
                isAvailable: true,
              },
            },
          },
        }),
      );
    });

    test("should order restaurants by name ascending", async () => {
      prisma.restaurant.findMany.mockResolvedValue(mockRestaurants);

      await findAll();

      expect(prisma.restaurant.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: {
            name: "asc",
          },
        }),
      );
    });

    test("should propagate database errors", async () => {
      const databaseError = new Error("Database connection failed");

      prisma.restaurant.findMany.mockRejectedValue(databaseError);

      await expect(findAll()).rejects.toThrow(
        "Database connection failed",
      );
    });
  });

  // ==========================================
  // FIND RESTAURANT BY ID
  // ==========================================

  describe("findById", () => {
    test("should retrieve a restaurant by ID", async () => {
      prisma.restaurant.findUnique.mockResolvedValue(mockRestaurants[0]);

      const result = await findById("rest-001");

      expect(prisma.restaurant.findUnique).toHaveBeenCalledWith({
        where: {
          id: "rest-001",
        },
        include: {
          menus: {
            where: {
              isAvailable: true,
            },
          },
        },
      });

      expect(result).toEqual(mockRestaurants[0]);
      expect(result.id).toBe("rest-001");
    });

    test("should return null when restaurant does not exist", async () => {
      prisma.restaurant.findUnique.mockResolvedValue(null);

      const result = await findById("rest-unknown");

      expect(result).toBeNull();
    });

    test("should only include available menus in the query", async () => {
      prisma.restaurant.findUnique.mockResolvedValue(mockRestaurants[0]);

      await findById("rest-001");

      expect(prisma.restaurant.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({
          include: {
            menus: {
              where: {
                isAvailable: true,
              },
            },
          },
        }),
      );
    });

    test("should propagate database errors", async () => {
      prisma.restaurant.findUnique.mockRejectedValue(
        new Error("Database query failed"),
      );

      await expect(findById("rest-001")).rejects.toThrow(
        "Database query failed",
      );
    });
  });
});
