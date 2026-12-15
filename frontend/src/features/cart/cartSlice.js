import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
  restaurantId: null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { menu, restaurantId } = action.payload;

      if (!menu?.id || !restaurantId) {
        console.error("Invalid addToCart payload:", action.payload);
        return;
      }

      // only can contain items from 1 restaurant
      if (
        state.restaurantId &&
        state.restaurantId !== restaurantId
      ) {
        console.warn("Cart contains items from another restaurant.");
        return;
      }

      state.restaurantId = restaurantId;

      const existingItem = state.items.find(
        (item) => item.id === menu.id
      );

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({
          ...menu,
          quantity: 1,
        });
      }
    },

    increaseQuantity: (state, action) => {
      const item = state.items.find(
        (item) => item.id === action.payload
      );

      if (item) item.quantity += 1;
    },

    decreaseQuantity: (state, action) => {
      const item = state.items.find(
        (item) => item.id === action.payload
      );

      if (!item) return;

      item.quantity -= 1;

      if (item.quantity <= 0) {
        state.items = state.items.filter(
          (item) => item.id !== action.payload
        );
      }

      if (state.items.length === 0) {
        state.restaurantId = null;
      }
    },

    removeFromCart: (state, action) => {
      state.items = state.items.filter(
        (item) => item.id !== action.payload
      );

      if (state.items.length === 0) {
        state.restaurantId = null;
      }
    },

    clearCart: (state) => {
      state.items = [];
      state.restaurantId = null;
    },
  },
});

export const {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  clearCart,
} = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;

export const selectCartCount = (state) =>
  state.cart.items.reduce(
    (total, item) => total + item.quantity,
    0
  );

export const selectCartTotal = (state) =>
  state.cart.items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

export default cartSlice.reducer;