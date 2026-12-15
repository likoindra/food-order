import { configureStore } from "@reduxjs/toolkit";
import restaurantReducer from "../features/restaurants/restaurantSlice";
import cartReducer from "../features/cart/cartSlice";
import authReducer from "../features/auth/authSlice";
import { loadCartFromStorage, saveCartToStorage } from "../utils/cartStorage";
import { configureApi } from "../services/api";

// import { persistStore, persistReducer } from "redux-persist";
// import storage from "redux-persist/lib/storage";

// const persistConfig = {
//   key: "root2",
//   storage,
// };

// const persistedReducer = persistReducer(persistConfig, authReducer);
// const persistedCartReducer = persistReducer(persistConfig, cartReducer);
// const persistedRestaurantReducer = persistReducer(
//   persistConfig,
//   restaurantReducer,
// );

// const reducers = combineReducers({
//   auth: authReducer,
//   cart: cartReducer,
//   restaurants: restaurantReducer,
// });

// const persistedReducers = persistReducer(persistConfig, reducers);

const preloadedCart = loadCartFromStorage();

const cartPersistenceMiddleware = (storeAPI) => (next) => (action) => {
  const result = next(action);

  if (action.type?.startsWith("cart/")) {
    const cart = storeAPI.getState().cart;
    saveCartToStorage(cart);
  }

  return result;
};

export const store = configureStore({
  // reducer: persistedReducers,
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    restaurants: restaurantReducer,
  },

  preloadedState: {
    cart: preloadedCart,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(cartPersistenceMiddleware),
});

configureApi({ getState: store.getState, dispatch: store.dispatch });

// const persistor = persistStore(store);

// export { persistor };
