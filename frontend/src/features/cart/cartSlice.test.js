
import cartReducer, {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  clearCart,
  selectCartItems,
  selectCartCount,
  selectCartTotal,
} from "./cartSlice";

describe("Cart Slice", () => {
  let initialState;

  const restaurantId = "restaurant-1";

  const menuA = {
    id: "menu-1",
    name: "Chicken Burger",
    price: 25000,
    description: "Grilled chicken burger",
  };

  const menuB = {
    id: "menu-2",
    name: "French Fries",
    price: 15000,
    description: "Crispy french fries",
  };

  beforeEach(() => {
    initialState = cartReducer(undefined, { type: "@@INIT" });
  });

  describe("addToCart", () => {
    test("should add a new menu item to cart", () => {
      const state = cartReducer(
        initialState,
        addToCart({ menu: menuA, restaurantId }),
      );

      expect(state.items).toHaveLength(1);
      expect(state.items[0]).toMatchObject({
        ...menuA,
        quantity: 1,
      });
      expect(state.restaurantId).toBe(restaurantId);
    });

    test("should increase quantity when adding an existing menu", () => {
      const stateWithItem = cartReducer(
        initialState,
        addToCart({ menu: menuA, restaurantId }),
      );

      const state = cartReducer(
        stateWithItem,
        addToCart({ menu: menuA, restaurantId }),
      );

      expect(state.items).toHaveLength(1);
      expect(state.items[0].quantity).toBe(2);
    });

    test("should not add menu from another restaurant", () => {
      const stateWithItem = cartReducer(
        initialState,
        addToCart({ menu: menuA, restaurantId }),
      );

      const consoleSpy = jest.spyOn(console, "warn").mockImplementation();

      const state = cartReducer(
        stateWithItem,
        addToCart({
          menu: menuB,
          restaurantId: "restaurant-2",
        }),
      );

      expect(state.items).toHaveLength(1);
      expect(state.items[0].id).toBe(menuA.id);
      expect(state.restaurantId).toBe(restaurantId);

      consoleSpy.mockRestore();
    });

    test("should ignore invalid menu payload", () => {
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();

      const state = cartReducer(
        initialState,
        addToCart({
          menu: {},
          restaurantId,
        }),
      );

      expect(state.items).toHaveLength(0);
      expect(state.restaurantId).toBeNull();

      consoleSpy.mockRestore();
    });
  });

  describe("increaseQuantity", () => {
    test("should increase item quantity by one", () => {
      const stateWithItem = cartReducer(
        initialState,
        addToCart({ menu: menuA, restaurantId }),
      );

      const state = cartReducer(
        stateWithItem,
        increaseQuantity(menuA.id),
      );

      expect(state.items[0].quantity).toBe(2);
    });

    test("should do nothing when item does not exist", () => {
      const state = cartReducer(
        initialState,
        increaseQuantity("unknown-menu"),
      );

      expect(state.items).toHaveLength(0);
    });
  });

  describe("decreaseQuantity", () => {
    test("should decrease item quantity by one", () => {
      let state = cartReducer(
        initialState,
        addToCart({ menu: menuA, restaurantId }),
      );

      state = cartReducer(
        state,
        increaseQuantity(menuA.id),
      );

      state = cartReducer(
        state,
        decreaseQuantity(menuA.id),
      );

      expect(state.items[0].quantity).toBe(1);
    });

    test("should remove item when quantity reaches zero", () => {
      const stateWithItem = cartReducer(
        initialState,
        addToCart({ menu: menuA, restaurantId }),
      );

      const state = cartReducer(
        stateWithItem,
        decreaseQuantity(menuA.id),
      );

      expect(state.items).toHaveLength(0);
      expect(state.restaurantId).toBeNull();
    });
  });

  describe("removeFromCart", () => {
    test("should remove selected item from cart", () => {
      let state = cartReducer(
        initialState,
        addToCart({ menu: menuA, restaurantId }),
      );

      state = cartReducer(
        state,
        addToCart({ menu: menuB, restaurantId }),
      );

      state = cartReducer(
        state,
        removeFromCart(menuA.id),
      );

      expect(state.items).toHaveLength(1);
      expect(state.items[0].id).toBe(menuB.id);
      expect(state.restaurantId).toBe(restaurantId);
    });

    test("should reset restaurantId when the last item is removed", () => {
      const stateWithItem = cartReducer(
        initialState,
        addToCart({ menu: menuA, restaurantId }),
      );

      const state = cartReducer(
        stateWithItem,
        removeFromCart(menuA.id),
      );

      expect(state.items).toHaveLength(0);
      expect(state.restaurantId).toBeNull();
    });
  });

  describe("clearCart", () => {
    test("should clear all items and reset restaurantId", () => {
      const stateWithItem = cartReducer(
        initialState,
        addToCart({ menu: menuA, restaurantId }),
      );

      const state = cartReducer(
        stateWithItem,
        clearCart(),
      );

      expect(state.items).toHaveLength(0);
      expect(state.restaurantId).toBeNull();
    });
  });

  describe("cart selectors", () => {
    test("should select cart items", () => {
      const cart = cartReducer(
        initialState,
        addToCart({ menu: menuA, restaurantId }),
      );

      const state = { cart };

      expect(selectCartItems(state)).toHaveLength(1);
      expect(selectCartItems(state)[0].name).toBe(menuA.name);
    });

    test("should calculate total item quantity", () => {
      let cart = cartReducer(
        initialState,
        addToCart({ menu: menuA, restaurantId }),
      );

      cart = cartReducer(
        cart,
        addToCart({ menu: menuB, restaurantId }),
      );

      cart = cartReducer(
        cart,
        increaseQuantity(menuA.id),
      );

      expect(selectCartCount({ cart })).toBe(3);
    });

    test("should calculate cart total correctly", () => {
      let cart = cartReducer(
        initialState,
        addToCart({ menu: menuA, restaurantId }),
      );

      cart = cartReducer(
        cart,
        addToCart({ menu: menuB, restaurantId }),
      );

      cart = cartReducer(
        cart,
        increaseQuantity(menuA.id),
      );

      // (25,000 x 2) + (15,000 x 1) = 65,000
      expect(selectCartTotal({ cart })).toBe(65000);
    });

    test("should return zero for an empty cart", () => {
      const state = { cart: initialState };

      expect(selectCartCount(state)).toBe(0);
      expect(selectCartTotal(state)).toBe(0);
    });
  });
});
