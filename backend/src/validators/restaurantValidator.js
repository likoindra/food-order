
const { z } = require("zod");

const restaurantFields = {
  name: z.string().trim().min(1, "Restaurant name is required"),
  description: z.string().trim().min(1, "Description is required"),
  category: z.string().trim().min(1, "Category is required"),
  image: z.string().url("Image must be a valid URL").nullable().optional(),
  deliveryTime: z.string().trim().min(1, "Delivery time is required"),
  deliveryFee: z
    .number()
    .int("Delivery fee must be an integer")
    .nonnegative("Delivery fee cannot be negative"),
};

const createRestaurantSchema = z.object(restaurantFields);

const updateRestaurantSchema = z
  .object(restaurantFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

const updateRestaurantStatusSchema = z.object({
  isActive: z.boolean({
    required_error: "Restaurant status is required",
    invalid_type_error: "isActive must be a boolean",
  }),
});

module.exports = {
  createRestaurantSchema,
  updateRestaurantSchema,
  updateRestaurantStatusSchema,
};
