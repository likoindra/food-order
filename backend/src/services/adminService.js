
const prisma = require("../config/prisma");

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "DELIVERING",
  "COMPLETED",
  "CANCELLED",
];

const getDashboardStats = async () => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const startDate = new Date(today);
  startDate.setUTCDate(startDate.getUTCDate() - 6);

  const [
    totalOrders,
    completedRevenue,
    pendingOrders,
    totalCustomers,
    activeRestaurants,
    statusGroups,
    recentOrders,
  ] = await Promise.all([
    // Semua pesanan
    prisma.order.count(),

    // Revenue hanya dari pesanan yang selesai
    prisma.order.aggregate({
      where: {
        status: "COMPLETED",
      },
      _sum: {
        total: true,
      },
    }),

    // Pesanan yang menunggu konfirmasi
    prisma.order.count({
      where: {
        status: "PENDING",
      },
    }),

    // Customer dengan akun aktif
    prisma.user.count({
      where: {
        role: "CUSTOMER",
        isActive: true,
      },
    }),

    // Restoran aktif
    prisma.restaurant.count({
      where: {
        isActive: true,
      },
    }),

    // Distribusi status pesanan
    prisma.order.groupBy({
      by: ["status"],
      _count: {
        _all: true,
      },
    }),

    // Pesanan dalam 7 hari terakhir
    prisma.order.findMany({
      where: {
        createdAt: {
          gte: startDate,
        },
      },
      select: {
        createdAt: true,
        total: true,
        status: true,
      },
    }),
  ]);

  const statusCountMap = Object.fromEntries(
    statusGroups.map((item) => [
      item.status,
      item._count._all,
    ])
  );

  const orderStatusDistribution = ORDER_STATUSES.map((status) => ({
    status,
    count: statusCountMap[status] || 0,
  }));

  const trendMap = new Map();

  for (let i = 0; i < 7; i++) {
    const date = new Date(startDate);
    date.setUTCDate(startDate.getUTCDate() + i);

    const dateKey = date.toISOString().slice(0, 10);

    trendMap.set(dateKey, {
      date: dateKey,
      orders: 0,
      revenue: 0,
    });
  }

  recentOrders.forEach((order) => {
    const dateKey = order.createdAt.toISOString().slice(0, 10);
    const dailyData = trendMap.get(dateKey);

    if (!dailyData) return;

    dailyData.orders += 1;

    if (order.status === "COMPLETED") {
      dailyData.revenue += order.total;
    }
  });

  const orderTrend = Array.from(trendMap.values());

  return {
    stats: {
      totalOrders,
      totalRevenue: completedRevenue._sum.total || 0,
      pendingOrders,
      totalCustomers,
      activeRestaurants,
    },
    orderTrend,
    orderStatusDistribution,
  };
};

module.exports = {
  getDashboardStats,
};
