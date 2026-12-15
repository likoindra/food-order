const restaurantService = require("../services/restaurantService.js");

async function getRestaurants(req, res, next) {
  try {
    const restaurants = await restaurantService.findAll();

    return res.status(200).json({
      success: true,
      data: restaurants,
    });
  } catch (error) {
    return next(error);
  }
}

async function getRestaurantById(req, res, next) {
  try {
    const restaurant = await restaurantService.findById(
      req.params.restaurantId
    );

    if (!restaurant) {
      const error = new Error("Restaurant not found");
      error.statusCode = 404;

      return next(error);
    }

    return res.status(200).json({
      success: true,
      data: restaurant,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getRestaurants,
  getRestaurantById,
};
