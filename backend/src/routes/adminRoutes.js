const express = require("express");
const router = express.Router();

const authenticateToken = require("../middlewares/authMiddleware");
const { authorizeRoles } = require("../middlewares/roleMiddleware");

const adminController = require("../controllers/adminController");

const menuController = require("../controllers/menuController");

router.use(authenticateToken, authorizeRoles("ADMIN"));

// Dashboard
router.get("/dashboard", adminController.getDashboardStats);

router.get("/orders", adminController.getAdminOrders);
router.get("/orders/:orderId", adminController.getAdminOrderById);
router.patch("/orders/:orderId/status", adminController.updateAdminOrderStatus);

// Restaurant management
router.get("/restaurants", adminController.getAdminRestaurants);

router.post("/restaurants", adminController.createAdminRestaurant);

router.patch("/restaurants/:id", adminController.updateAdminRestaurant);

router.patch(
  "/restaurants/:id/status",
  adminController.updateAdminRestaurantStatus,
);

// Menu management
router.get("/menus", menuController.getAdminMenus);

router.get("/menus/:id", menuController.getAdminMenuById);

router.post(
  "/restaurants/:restaurantId/menus",
  menuController.createAdminMenu
);

router.patch("/menus/:id", menuController.updateAdminMenu);

router.patch(
  "/menus/:id/status",
  menuController.updateAdminMenuStatus
);

// Temporary RBAC testing endpoint
// router.get("/test", (req, res) => {
//   return res.status(200).json({
//     success: true,
//     message: "Admin access granted",
//     data: {
//       user: req.user,
//     },
//   });
// });

module.exports = router;
