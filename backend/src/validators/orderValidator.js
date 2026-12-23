const { z } = require("zod");

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "DELIVERING",
  "COMPLETED",
  "CANCELLED",
];

const createOrderSchema = z.object({
  restaurantId: z.string().min(1, "Restaurant ID is required"),

  customerName: z.string().trim().min(1, "Customer name is required"),

  customerPhone: z.string().trim().min(8, "Invalid phone number"),

  customerAddress: z.string().trim().min(1, "Customer address is required"),

  items: z
    .array(
      z.object({
        menuId: z.string().min(1, "Menu ID is required"),
        quantity: z
          .number()
          .int("Quantity must be an integer")
          .positive("Quantity must be greater than zero")
          .max(99, "Maximum quantity per menu is 99"),
      }),
    )
    .min(1, "Order must contain at least one item"),
});

// Filter dan pagination untuk admin order list
const adminOrderQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  status: z.enum(ORDER_STATUSES).optional(),
  search: z.string().trim().optional(),
});

// Request untuk mengubah status order
const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES, {
    errorMap: () => ({
      message: "Invalid order status",
    }),
  }),
});

module.exports = {
  createOrderSchema,
  adminOrderQuerySchema,
  updateOrderStatusSchema,
};
