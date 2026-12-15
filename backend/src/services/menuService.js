
const prisma = require("../config/prisma");

async function findAllForAdmin({ page, limit, restaurantId }) {
  const skip = (page - 1) * limit;

  const where = restaurantId ? { restaurantId } : {};

  const [menus, total] = await prisma.$transaction([
    prisma.menu.findMany({
      where,
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            isActive: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    }),
    prisma.menu.count({ where }),
  ]);

  return {
    data: menus,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function findByIdForAdmin(id) {
  const menu = await prisma.menu.findUnique({
    where: { id },
    include: {
      restaurant: {
        select: {
          id: true,
          name: true,
          isActive: true,
        },
      },
    },
  });

  if (!menu) {
    const error = new Error("Menu not found");
    error.statusCode = 404;
    throw error;
  }

  return menu;
}

async function createMenu(restaurantId, data) {
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: {
      id: true,
      isActive: true,
    },
  });

  if (!restaurant) {
    const error = new Error("Restaurant not found");
    error.statusCode = 404;
    throw error;
  }

  if (!restaurant.isActive) {
    const error = new Error("Cannot add menu to an inactive restaurant");
    error.statusCode = 400;
    throw error;
  }

  return prisma.menu.create({
    data: {
      ...data,
      restaurantId,
    },
    include: {
      restaurant: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}

async function updateMenu(id, data) {
  await findByIdForAdmin(id);

  return prisma.menu.update({
    where: { id },
    data,
    include: {
      restaurant: {
        select: {
          id: true,
          name: true,
          isActive: true,
        },
      },
    },
  });
}

async function updateMenuStatus(id, isAvailable) {
  await findByIdForAdmin(id);

  return prisma.menu.update({
    where: { id },
    data: { isAvailable },
    include: {
      restaurant: {
        select: {
          id: true,
          name: true,
          isActive: true,
        },
      },
    },
  });
}

module.exports = {
  findAllForAdmin,
  findByIdForAdmin,
  createMenu,
  updateMenu,
  updateMenuStatus,
};
