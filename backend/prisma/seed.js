
require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient({
  log: ["warn", "error"],
});

// const prisma = new PrismaClient();

const restaurants = [
  {
    id: "rest-001",
    name: "Burger House",
    description: "Delicious handcrafted burgers",
    category: "Burgers",
    image: "/images/burger-house.jpg",
    rating: 4.8,
    deliveryTime: "20-30 min",
    deliveryFee: 10000,
    menus: [
      {
        id: "menu-001",
        name: "Classic Burger",
        description: "Juicy beef patty with fresh vegetables",
        price: 45000,
        image: "/images/classic-burger.jpg",
      },
      {
        id: "menu-002",
        name: "Cheese Burger",
        description: "Beef burger with melted cheese",
        price: 50000,
        image: "/images/cheese-burger.jpg",
      },
      {
        id: "menu-003",
        name: "Double Beef Burger",
        description: "Double beef patty burger",
        price: 65000,
        image: "/images/double-beef-burger.jpg",
      },
    ],
  },
  {
    id: "rest-002",
    name: "Sushi Corner",
    description: "Fresh and delicious Japanese sushi",
    category: "Japanese",
    image: "/images/sushi-corner.jpg",
    rating: 4.7,
    deliveryTime: "25-35 min",
    deliveryFee: 12000,
    menus: [
      {
        id: "menu-004",
        name: "Salmon Sushi",
        description: "Fresh salmon nigiri",
        price: 35000,
        image: "/images/salmon-sushi.jpg",
      },
      {
        id: "menu-005",
        name: "California Roll",
        description: "Crab, avocado, and cucumber roll",
        price: 40000,
        image: "/images/california-roll.jpg",
      },
      {
        id: "menu-006",
        name: "Tuna Roll",
        description: "Fresh tuna sushi roll",
        price: 42000,
        image: "/images/tuna-roll.jpg",
      },
    ],
  },
];

async function main() {
  for (const restaurant of restaurants) {
    const { menus, ...restaurantData } = restaurant;

    await prisma.restaurant.upsert({
      where: { id: restaurant.id },
      update: restaurantData,
      create: restaurantData,
    });

    for (const menu of menus) {
      await prisma.menu.upsert({
        where: { id: menu.id },
        update: {
          ...menu,
          restaurantId: restaurant.id,
        },
        create: {
          ...menu,
          restaurantId: restaurant.id,
        },
      });
    }
  }

  console.log("Database seeded successfully!");
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
