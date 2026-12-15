
const CART_STORAGE_KEY = "foodorder_cart_v1";

const createEmptyCart = () => ({
  items: [],
  restaurantId: null,
});

const isValidCartItem = (item) => {
  return (
    item &&
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    Number.isFinite(Number(item.price)) &&
    Number(item.price) >= 0 &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0
  );
};

export const loadCartFromStorage = () => {
  try {
    const storedCart = localStorage.getItem(CART_STORAGE_KEY);

    if (!storedCart) {
      return createEmptyCart();
    }

    const parsedCart = JSON.parse(storedCart);

    if (
      !parsedCart ||
      !Array.isArray(parsedCart.items) ||
      (parsedCart.restaurantId !== null &&
        typeof parsedCart.restaurantId !== "string")
    ) {
      return createEmptyCart();
    }

    const items = parsedCart.items
      .filter(isValidCartItem)
      .map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description || "",
        price: Number(item.price),
        image: item.image || null,
        quantity: item.quantity,
      }));

    if (
      items.length > 0 &&
      typeof parsedCart.restaurantId !== "string"
    ) {
      return createEmptyCart();
    }

    return {
      items,
      restaurantId: items.length > 0
        ? parsedCart.restaurantId
        : null,
    };
  } catch (error) {
    console.error("Failed to load cart:", error);
    return createEmptyCart();
  }
};

export const saveCartToStorage = (cart) => {
  try {
    const safeCart = {
      restaurantId: cart.restaurantId,
      items: cart.items.map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description || "",
        price: Number(item.price),
        image: item.image || null,
        quantity: item.quantity,
      })),
    };

    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(safeCart)
    );
  } catch (error) {
    console.error("Failed to save cart:", error);
  }
};

export const clearCartStorage = () => {
  try {
    localStorage.removeItem(CART_STORAGE_KEY);
  } catch (error) {
    console.error("Failed to clear cart storage:", error);
  }
};
