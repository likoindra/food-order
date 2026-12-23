const adminService = require("../services/adminService");
const orderService = require("../services/orderService");
const restaurantService = require("../services/restaurantService");

const {
  adminOrderQuerySchema,
  updateOrderStatusSchema,
} = require("../validators/orderValidator");

const {
  createRestaurantSchema,
  updateRestaurantSchema,
  updateRestaurantStatusSchema,
} = require("../validators/restaurantValidator");

const getDashboardStats = async (req, res, next) => {
  try {
    const dashboardData = await adminService.getDashboardStats();

    return res.status(200).json({
      success: true,
      data: dashboardData,
    });
  } catch (error) {
    // console.error("Get admin dashboard error:", error);

    // return res.status(500).json({
    //   success: false,
    //   message: "Failed to retrieve dashboard statistics",
    // });
    return next(error);
  }
};

const getAdminOrders = async (req, res, next) => {
  try {
    const validation = adminOrderQuerySchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const result = await orderService.findAdminOrders(validation.data);

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    // console.error("Get admin orders error:", error);

    // return res.status(500).json({
    //   success: false,
    //   message: "Failed to retrieve orders",
    // });
    return next(error);
  }
};

const getAdminOrderById = async (req, res, next) => {
  try {
    const order = await orderService.findAdminOrderById(req.params.orderId);

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    // console.error("Get admin order detail error:", error);

    // return res.status(error.status || 500).json({
    //   success: false,
    //   message: error.status ? error.message : "Failed to retrieve order detail",
    // });
    return next(error);
  }
};

const updateAdminOrderStatus = async (req, res, next) => {
  try {
    const validation = updateOrderStatusSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const updatedOrder = await orderService.updateOrderStatus(
      req.params.orderId,
      validation.data.status,
    );

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: updatedOrder,
    });
  } catch (error) {
    // console.error("Update admin order status error:", error);

    // return res.status(error.status || 500).json({
    //   success: false,
    //   message: error.status ? error.message : "Failed to update order status",
    // });
    return next(error);
  }
};

const getAdminRestaurants = async (req, res, next) => {
  try {
    const restaurants = await restaurantService.findAllForAdmin();

    return res.status(200).json({
      success: true,
      data: restaurants,
    });
  } catch (error) {
    // console.error("Get admin restaurants error:", error);

    // return res.status(500).json({
    //   success: false,
    //   message: "Failed to retrieve restaurants",
    // });
    return next(error);
  }
};

const createAdminRestaurant = async (req, res, next) => {
  try {
    const validation = createRestaurantSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant data",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const restaurant = await restaurantService.createRestaurant(
      validation.data,
    );

    return res.status(201).json({
      success: true,
      message: "Restaurant created successfully",
      data: restaurant,
    });
  } catch (error) {
    // console.error("Create admin restaurant error:", error);

    // return res.status(500).json({
    //   success: false,
    //   message: "Failed to create restaurant",
    // });
    return next(error);
  }
};

const updateAdminRestaurant = async (req, res, next) => {
  try {
    const validation = updateRestaurantSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant data",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const restaurant = await restaurantService.updateRestaurant(
      req.params.id,
      validation.data,
    );

    return res.status(200).json({
      success: true,
      message: "Restaurant updated successfully",
      data: restaurant,
    });
  } catch (error) {
    // console.error("Update admin restaurant error:", error);

    // return res.status(error.statusCode || 500).json({
    //   success: false,
    //   message: error.statusCode ? error.message : "Failed to update restaurant",
    // });
    return next(error);
  }
};

const updateAdminRestaurantStatus = async (req, res, next) => {
  try {
    const validation = updateRestaurantStatusSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant status",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const restaurant = await restaurantService.updateRestaurantStatus(
      req.params.id,
      validation.data.isActive,
    );

    return res.status(200).json({
      success: true,
      message: "Restaurant status updated successfully",
      data: restaurant,
    });
  } catch (error) {
    // console.error("Update admin restaurant status error:", error);

    // return res.status(error.statusCode || 500).json({
    //   success: false,
    //   message: error.statusCode
    //     ? error.message
    //     : "Failed to update restaurant status",
    // });
    return next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAdminOrders,
  getAdminOrderById,
  updateAdminOrderStatus,
  getAdminRestaurants,
  createAdminRestaurant,
  updateAdminRestaurant,
  updateAdminRestaurantStatus,
};
