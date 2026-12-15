// const restaurants = [
//   {
//     id: "rest-001",
//     name: "Burger House",
//     description: "Fresh and delicious burgers made every day.",
//     category: "Fast Food",
//     image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
//     rating: 4.8,
//     deliveryTime: "20-30 min",
//     deliveryFee: 10000,
//     menus: [
//       {
//         id: "menu-001",
//         name: "Classic Burger",
//         description: "Beef patty, cheese, and fresh lettuce.",
//         price: 45000,
//         image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd"
//       },
//       {
//         id: "menu-002",
//         name: "Double Cheese Burger",
//         description: "Double beef patty with extra cheese.",
//         price: 65000,
//         image: "https://images.unsplash.com/photo-1553979459-d2229ba7433a"
//       }
//     ]
//   },
//   {
//     id: "rest-002",
//     name: "Sushi Corner",
//     description: "Japanese food for your everyday cravings.",
//     category: "Japanese",
//     image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c",
//     rating: 4.7,
//     deliveryTime: "25-35 min",
//     deliveryFee: 12000,
//     menus: [
//       {
//         id: "menu-003",
//         name: "Salmon Sushi",
//         description: "Fresh salmon sushi.",
//         price: 55000,
//         image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c"
//       }
//     ]
//   }
// ];

// function findAll() {
//   return restaurants;
// }

// function findById(id) {
//   return restaurants.find(
//     restaurant => restaurant.id === id
//   );
// }

// module.exports = {
//   findAll,
//   findById
// };

const prisma = require("../config/prisma");

async function findAll() {
  return prisma.restaurant.findMany({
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
}

async function findById(id) {
  return prisma.restaurant.findFirst({
    where: {
      id,
      isActive: true,
    },
    include: {
      menus: {
        where: {
          isAvailable: true,
        },
      },
    },
  });
}

async function findAllForAdmin() {
  return prisma.restaurant.findMany({
    include: {
      _count: {
        select: {
          menus: true,
          orders: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

async function createRestaurant(data) {
  return prisma.restaurant.create({
    data,
    include: {
      _count: {
        select: {
          menus: true,
          orders: true,
        },
      },
    },
  });
}

async function updateRestaurant(id, data) {
  const existingRestaurant = await prisma.restaurant.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existingRestaurant) {
    const error = new Error("Restaurant not found");
    error.statusCode = 404;
    throw error;
  }

  return prisma.restaurant.update({
    where: { id },
    data,
    include: {
      _count: {
        select: {
          menus: true,
          orders: true,
        },
      },
    },
  });
}

async function updateRestaurantStatus(id, isActive) {
  const existingRestaurant = await prisma.restaurant.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existingRestaurant) {
    const error = new Error("Restaurant not found");
    error.statusCode = 404;
    throw error;
  }

  return prisma.restaurant.update({
    where: { id },
    data: { isActive },
    include: {
      _count: {
        select: {
          menus: true,
          orders: true,
        },
      },
    },
  });
}

module.exports = {
  findAll,
  findById,
  findAllForAdmin,
  createRestaurant,
  updateRestaurant,
  updateRestaurantStatus,
};
