
const { z } = require("zod");

// Query parameters untuk daftar menu Admin
const adminMenuQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  restaurantId: z.string().trim().min(1).optional(),
});

// Validasi pembuatan menu
const createMenuSchema = z.object({
  name: z.string().trim().min(1, "Menu name is required"),
  description: z.string().trim().min(1, "Description is required"),
  price: z.number().int().positive("Price must be greater than zero"),
  image: z.string().url("Image must be a valid URL").nullable().optional(),
});

// Validasi perubahan informasi menu
const updateMenuSchema = z
  .object({
    name: z.string().trim().min(1, "Menu name is required").optional(),
    description: z.string().trim().min(1, "Description is required").optional(),
    price: z.number().int().positive("Price must be greater than zero").optional(),
    image: z.string().url("Image must be a valid URL").nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

// Validasi status ketersediaan menu
const updateMenuStatusSchema = z.object({
  isAvailable: z.boolean({
    required_error: "Menu availability status is required",
    invalid_type_error: "isAvailable must be a boolean",
  }),
});

module.exports = {
  adminMenuQuerySchema,
  createMenuSchema,
  updateMenuSchema,
  updateMenuStatusSchema,
};
