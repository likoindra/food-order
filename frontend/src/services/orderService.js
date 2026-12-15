import api from "./api";

export const getOrders = async ({ page, limit, signal } = {}) => {
  const response = await api.get("/orders", {
    params: {
      page,
      limit,
    },
    signal,
  });

  return response.data;
};

export const getOrderById = async (orderId, { signal } = {}) => {
  const response = await api.get(`/orders/${orderId}`, {
    signal,
  });

  return response.data;
};

export const createOrder = async (payload, idempotencyKey) => {
  const response = await api.post("/orders", payload, {
    headers: {
      "Idempotency-Key": idempotencyKey,
    }
  });

  return response.data;
};