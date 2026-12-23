const crypto = require("crypto");
const prisma = require("../config/prisma");

function createOrderRequestHash(orderData) {
  const normalizedPayload = {
    restaurantId: orderData.restaurantId,
    customerName: orderData.customerName,
    customerPhone: orderData.customerPhone,
    customerAddress: orderData.customerAddress,
    items: [...orderData.items]
      .map((item) => ({
        menuId: item.menuId,
        quantity: item.quantity,
      }))
      .sort((a, b) => a.menuId.localeCompare(b.menuId)),
  };

  return crypto
    .createHash("sha256")
    .update(JSON.stringify(normalizedPayload))
    .digest("hex");
}

async function createOrder(orderData, idempotencyKey) {
  if (!idempotencyKey) {
    const error = new Error("Idempotency key is required");
    error.status = 400;
    throw error;
  }

  const requestHash = createOrderRequestHash(orderData);

  const findExistingOrder = async () => {
    return prisma.order.findUnique({
      where: {
        idempotencyKey,
      },
      include: {
        restaurant: true,
        items: true,
      },
    });
  };

  // Check whether this checkout attempt already created an order.
  const existingOrder = await findExistingOrder();

  if (existingOrder) {
    if (
      existingOrder.userId !== orderData.userId ||
      existingOrder.idempotencyRequestHash !== requestHash
    ) {
      const error = new Error(
        "This checkout key has already been used with different order data.",
      );
      error.status = 409;
      throw error;
    }

    return {
      order: existingOrder,
      replayed: true,
    };
  }

  try {
    const order = await prisma.$transaction(async (tx) => {
      const restaurant = await tx.restaurant.findUnique({
        where: {
          id: orderData.restaurantId,
        },
      });

      if (!restaurant || !restaurant.isActive) {
        const error = new Error("Restaurant not found or inactive");
        error.status = 404;
        throw error;
      }

      const itemQuantities = new Map();

      for (const item of orderData.items) {
        const currentQuantity = itemQuantities.get(item.menuId) || 0;

        itemQuantities.set(item.menuId, currentQuantity + item.quantity);
      }

      const menuIds = [...itemQuantities.keys()];

      const menus = await tx.menu.findMany({
        where: {
          id: {
            in: menuIds,
          },
          restaurantId: orderData.restaurantId,
          isAvailable: true,
        },
      });

      if (menus.length !== menuIds.length) {
        const error = new Error(
          "One or more menu items are invalid or unavailable",
        );
        error.status = 400;
        throw error;
      }

      const orderItems = menus.map((menu) => {
        const quantity = itemQuantities.get(menu.id);
        const subtotal = menu.price * quantity;

        return {
          menuId: menu.id,
          menuName: menu.name,
          price: menu.price,
          quantity,
          subtotal,
        };
      });

      const subtotal = orderItems.reduce(
        (total, item) => total + item.subtotal,
        0,
      );

      const deliveryFee = restaurant.deliveryFee;
      const total = subtotal + deliveryFee;

      return tx.order.create({
        data: {
          userId: orderData.userId,
          restaurantId: orderData.restaurantId,
          customerName: orderData.customerName,
          customerPhone: orderData.customerPhone,
          customerAddress: orderData.customerAddress,
          subtotal,
          deliveryFee,
          total,
          idempotencyKey,
          idempotencyRequestHash: requestHash,
          items: {
            create: orderItems,
          },
        },
        include: {
          restaurant: true,
          items: true,
        },
      });
    });

    return {
      order,
      replayed: false,
    };
  } catch (error) {
    // A concurrent request may have created the same key first.
    if (error.code === "P2002") {
      const duplicatedOrder = await findExistingOrder();

      if (duplicatedOrder) {
        if (
          duplicatedOrder.userId !== orderData.userId ||
          duplicatedOrder.idempotencyRequestHash !== requestHash
        ) {
          const conflictError = new Error(
            "This checkout key has already been used with different order data.",
          );
          conflictError.status = 409;
          throw conflictError;
        }

        return {
          order: duplicatedOrder,
          replayed: true,
        };
      }
    }

    throw error;
  }
}

// async function createOrder(orderData) {
//   const {
//     userId,
//     restaurantId,
//     customerName,
//     customerPhone,
//     customerAddress,
//     items,
//   } = orderData;

//   return prisma.$transaction(async (tx) => {
//     // Validate resto
//     const restaurant = await tx.restaurant.findUnique({
//       where: {
//         id: restaurantId,
//       },
//     });

//     if (!restaurant || !restaurant.isActive) {
//       const error = new Error("Restaurant not found or inactive");
//       error.status = 404;
//       throw error;
//     }

//     // Aggregate duplicate menu items
//     const itemQuantities = new Map();

//     for (const item of items) {
//       const currentQuantity = itemQuantities.get(item.menuId) || 0;

//       itemQuantities.set(item.menuId, currentQuantity + item.quantity);
//     }

//     const menuIds = [...itemQuantities.keys()];

//     // Get available menus from the selected restaurant
//     const menus = await tx.menu.findMany({
//       where: {
//         id: {
//           in: menuIds,
//         },
//         restaurantId,
//         isAvailable: true,
//       },
//     });

//     if (menus.length !== menuIds.length) {
//       const error = new Error(
//         "One or more menu items are invalid or unavailable",
//       );
//       error.status = 400;
//       throw error;
//     }

//     // Calculate order items using database prices
//     const orderItems = menus.map((menu) => {
//       const quantity = itemQuantities.get(menu.id);
//       const subtotal = menu.price * quantity;

//       return {
//         menuId: menu.id,
//         menuName: menu.name,
//         price: menu.price,
//         quantity,
//         subtotal,
//       };
//     });

//     // Calculate totals on backend
//     const subtotal = orderItems.reduce(
//       (total, item) => total + item.subtotal,
//       0,
//     );

//     const deliveryFee = restaurant.deliveryFee;
//     const total = subtotal + deliveryFee;

//     // Create order and order items
//     const order = await tx.order.create({
//       data: {
//         userId,
//         restaurantId,
//         customerName,
//         customerPhone,
//         customerAddress,
//         subtotal,
//         deliveryFee,
//         total,
//         items: {
//           create: orderItems,
//         },
//       },
//       include: {
//         restaurant: true,
//         items: true,
//       },
//     });

//     return order;
//   });
// }

async function findOrderById(orderId, user) {
  const where = {
    id: orderId,
  };

  // user hanya bisa melihat ordernya sendiri
  if (user.role !== "ADMIN") {
    where.userId = user.id;
  }

  const order = await prisma.order.findFirst({
    where,
    include: {
      restaurant: true,
      items: true,
    },
  });

  if (!order) {
    const error = new Error("Order not found");
    error.status = 404;
    throw error;
  }

  return order;

  // Find order based on PK
  // return prisma.order.findUnique({
  //   where: {
  //     id: orderId,
  //   },
  //   include: {
  //     restaurant: true,
  //     items: true,
  //   },
  // });
}

async function findAllOrders({ page = 1, limit = 10, user }) {
  const skip = (page - 1) * limit;

  // console.log("Pagination:", { page, limit, skip });

  // admin bisa melihat semua order, user hanya bisa melihat ordernya sendiri
  const where = user.role === "ADMIN" ? {} : { userId: user.id };

  // jika ada 25 order dan limit=10, halaman pertama mengambil 10 order terbaru
  const [orders, totalItems] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      skip,
      take: limit, // menentukan jumlah data
      include: {
        restaurant: true,
        items: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    }),

    prisma.order.count({
      where,
    }),
  ]);

  return {
    data: orders,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    },
  };
}

const ALLOWED_STATUS_TRANSITIONS = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["DELIVERING", "CANCELLED"],
  DELIVERING: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

async function findAdminOrders({ page = 1, limit = 10, status, search }) {
  const skip = (page - 1) * limit;

  const where = {
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            {
              id: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              customerName: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              customerPhone: {
                contains: search,
              },
            },
          ],
        }
      : {}),
  };

  const [orders, totalItems] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      include: {
        restaurant: true,
        items: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    }),

    prisma.order.count({
      where,
    }),
  ]);

  return {
    data: orders,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    },
  };
}

async function findAdminOrderById(orderId) {
  return findOrderById(orderId, { role: "ADMIN" });
}

async function updateOrderStatus(orderId, nextStatus) {
  return prisma.$transaction(async (tx) => {
    const existingOrder = await tx.order.findUnique({
      where: {
        id: orderId,
      },
    });

    if (!existingOrder) {
      const error = new Error("Order not found");
      error.status = 404;
      throw error;
    }

    const allowedStatuses =
      ALLOWED_STATUS_TRANSITIONS[existingOrder.status] || [];

    if (!allowedStatuses.includes(nextStatus)) {
      const error = new Error(
        `Cannot change order status from ${existingOrder.status} to ${nextStatus}`,
      );
      error.status = 409;
      throw error;
    }

    const updateResult = await tx.order.updateMany({
      where: {
        id: orderId,
        status: existingOrder.status,
      },
      data: {
        status: nextStatus,
      },
    });

    if (updateResult.count === 0) {
      const error = new Error(
        "Order status has changed. Please refresh and try again.",
      );
      error.status = 409;
      throw error;
    }

    return tx.order.findUnique({
      where: {
        id: orderId,
      },
      include: {
        restaurant: true,
        items: true,
      },
    });
  });
}

module.exports = {
  createOrder,
  findOrderById,
  findAllOrders,
  findAdminOrders,
  findAdminOrderById,
  updateOrderStatus,
};
