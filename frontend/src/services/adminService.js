import api from "./api";

export const getDashboardStats = async () => {
  const response = await api.get("/admin/dashboard");

  if (!response.data?.success) {
    throw new Error(
      response.data?.message || "Failed to retrieve dashboard statistics",
    );
  }

  return response.data.data;
};

// Get admin orders with pagination and status filter
export const getAdminOrders = async ({ page = 1, limit = 10, status, search } = {}) => {
  const response = await api.get("/admin/orders", {
    params: {
      page,
      limit,
      ...(status ? { status } : {}),
      ...(search ? { search } : {}),
    },
  });

  if (!response.data?.success) {
    throw new Error(response.data?.message || "Failed to retrieve orders");
  }

  return {
    data: response.data.data,
    pagination: response.data.pagination,
  };
};

// Get admin order detail
export const getAdminOrderById = async (orderId) => {
  const response = await api.get(`/admin/orders/${orderId}`);

  if (!response.data?.success) {
    throw new Error(
      response.data?.message || "Failed to retrieve order detail",
    );
  }

  return response.data.data;
};

// Update admin order status
export const updateAdminOrderStatus = async (orderId, status) => {
  const response = await api.patch(`/admin/orders/${orderId}/status`, {
    status,
  });

  if (!response.data?.success) {
    throw new Error(response.data?.message || "Failed to update order status");
  }

  return response.data.data;
};


// Get all admin restaurants
export const getAdminRestaurants = async () => {
  const response = await api.get("/admin/restaurants");

  if (!response.data?.success) {
    throw new Error(
      response.data?.message || "Failed to retrieve restaurants",
    );
  }

  return response.data.data;
};

// Create admin restaurant
export const createAdminRestaurant = async (restaurantData) => {
  const response = await api.post("/admin/restaurants", restaurantData);

  if (!response.data?.success) {
    throw new Error(
      response.data?.message || "Failed to create restaurant",
    );
  }

  return response.data.data;
};

// Update admin restaurant
export const updateAdminRestaurant = async (restaurantId, restaurantData) => {
  const response = await api.patch(
    `/admin/restaurants/${restaurantId}`,
    restaurantData,
  );

  if (!response.data?.success) {
    throw new Error(
      response.data?.message || "Failed to update restaurant",
    );
  }

  return response.data.data;
};

// Update admin restaurant status
export const updateAdminRestaurantStatus = async (
  restaurantId,
  isActive,
) => {
  const response = await api.patch(
    `/admin/restaurants/${restaurantId}/status`,
    { isActive },
  );

  if (!response.data?.success) {
    throw new Error(
      response.data?.message || "Failed to update restaurant status",
    );
  }

  return response.data.data;
};

