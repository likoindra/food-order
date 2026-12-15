
const menuService = require("../services/menuService");

const {
  adminMenuQuerySchema,
  createMenuSchema,
  updateMenuSchema,
  updateMenuStatusSchema,
} = require("../validators/menuValidator");

// GET /api/admin/menus
const getAdminMenus = async (req, res) => {
  try {
    const validation = adminMenuQuerySchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const result = await menuService.findAllForAdmin(validation.data);

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get admin menus error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve menus",
    });
  }
};

// GET /api/admin/menus/:id
const getAdminMenuById = async (req, res) => {
  try {
    const menu = await menuService.findByIdForAdmin(req.params.id);

    return res.status(200).json({
      success: true,
      data: menu,
    });
  } catch (error) {
    console.error("Get admin menu detail error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to retrieve menu detail",
    });
  }
};

// POST /api/admin/restaurants/:restaurantId/menus
const createAdminMenu = async (req, res) => {
  try {
    const validation = createMenuSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu data",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const menu = await menuService.createMenu(
      req.params.restaurantId,
      validation.data
    );

    return res.status(201).json({
      success: true,
      message: "Menu created successfully",
      data: menu,
    });
  } catch (error) {
    console.error("Create admin menu error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to create menu",
    });
  }
};

// PATCH /api/admin/menus/:id
const updateAdminMenu = async (req, res) => {
  try {
    const validation = updateMenuSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu data",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const menu = await menuService.updateMenu(
      req.params.id,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Menu updated successfully",
      data: menu,
    });
  } catch (error) {
    console.error("Update admin menu error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to update menu",
    });
  }
};

// PATCH /api/admin/menus/:id/status
const updateAdminMenuStatus = async (req, res) => {
  try {
    const validation = updateMenuStatusSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu availability status",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const menu = await menuService.updateMenuStatus(
      req.params.id,
      validation.data.isAvailable
    );

    return res.status(200).json({
      success: true,
      message: "Menu availability updated successfully",
      data: menu,
    });
  } catch (error) {
    console.error("Update admin menu status error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to update menu availability",
    });
  }
};

module.exports = {
  getAdminMenus,
  getAdminMenuById,
  createAdminMenu,
  updateAdminMenu,
  updateAdminMenuStatus,
};
