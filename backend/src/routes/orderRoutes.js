const express = require("express");
const {
  createOrder,
  getOrderById,
  getAllOrders,
} = require("../controllers/orderController");
const orderController = require("../controllers/orderController");
const authenticateToken = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/", authenticateToken, orderController.createOrder);

router.get("/", authenticateToken, orderController.getAllOrders);

router.get("/:orderId", authenticateToken, orderController.getOrderById);

module.exports = router;
