const express = require("express");
const router = express.Router();
const { loginLimiter } = require("../middlewares/rateLimitMiddleware");

const authController = require("../controllers/authController");
const authenticationToken = require("../middlewares/authMiddleware.js");
// const authorizeRoles = require("../middlewares/roleMiddleware.js");
const { validateRequestOrigin } = require("../middlewares/csrfMiddleware.js");

router.post("/register", authController.register);
router.post("/login", loginLimiter, authController.login);
router.post("/refresh", validateRequestOrigin, authController.refresh);
router.post("/logout", validateRequestOrigin, authController.logout);
router.get("/me", authenticationToken, authController.getMe);

// router.get(
//   "/admin-test",
//   authenticationToken,
//   authorizeRoles("ADMIN"),
//   (req, res) => {
//     return res.status(200).json({
//       success: true,
//       message: "Admin access granted",
//       data: {
//         user: req.user,
//       },
//     });
//   }
// );

module.exports = router;
