const orderService = require("../services/orderService");
const { createOrderSchema } = require("../validators/orderValidator");

// async function createOrder(req, res, next) {
//   try {
//     // console.log("Authenticated User:", req.user);
//     // console.log("Authenticated User ID:", req.user?.id);
//     // console.log("Request Body:", req.body);

//     // Validate request body
//     const validation = createOrderSchema.safeParse(req.body);

//     if (!validation.success) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid order data",
//         errors: validation.error.issues.map((issue) => ({
//           field: issue.path.join("."),
//           message: issue.message,
//         })),
//       });
//     }

//     if (!req.user?.id) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication required",
//       });
//     }

//     const order = await orderService.createOrder({
//       ...validation.data,
//       userId: req.user.id,
//     });

//     return res.status(201).json({
//       success: true,
//       message: "Order created successfully",
//       data: order,
//     });
//   } catch (error) {
//     return next(error);
//   }
// }

async function createOrder(req, res, next) {
  try {
    const validation = createOrderSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid order data",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const idempotencyKey = req.get("Idempotency-Key");

    if (
      typeof idempotencyKey !== "string" ||
      idempotencyKey.length < 16 ||
      idempotencyKey.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid Idempotency-Key header is required",
      });
    }

    const result = await orderService.createOrder(
      {
        ...validation.data,
        userId: req.user.id,
      },
      idempotencyKey,
    );

    return res.status(result.replayed ? 200 : 201).json({
      success: true,
      message: result.replayed
        ? "Existing order retrieved successfully"
        : "Order created successfully",
      data: result.order,
      replayed: result.replayed,
    });
  } catch (error) {
    return next(error);
  }
}

async function getOrderById(req, res, next) {
  try {
    const { orderId } = req.params;
    // console.log("Authenticated User:", orderId, 'Order id');

    const order = await orderService.findOrderById(orderId, req.user);

    // Check if there is no order
    // if (!order) {
    //   const error = Error("Order not found");
    //   error.statusCode = 404;
    //   return next(error);
    // }

    return res.status(200).json({
      success: true,
      message: "Order retrieved successfully",
      data: order,
    });
  } catch (error) {
    return next(error);
  }
}

async function getAllOrders(req, res, next) {
  try {
    // const page = Number(req.query.page) || 1;
    // const limit = Number(req.query.limit) || 10;

    const page = req.query.page === undefined ? 1 : Number(req.query.page);

    const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    const result = await orderService.findAllOrders({
      page,
      limit,
      user: req.user,
    });

    // console.log("Order service result:", result);

    return res.status(200).json({
      success: true,
      message: "Orders retrieved successfully",
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    return next(error);
  }
}

async function getAdminOrderById(req, res, next) {
  try {
    const { orderId } = req.params;

    const order = await orderService.findAdminOrderById(orderId);

    return res.status(200).json({
      success: true,
      message: "Order detail retrieved successfully",
      data: order,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createOrder,
  getOrderById,
  getAllOrders,
  getAdminOrderById,
};
