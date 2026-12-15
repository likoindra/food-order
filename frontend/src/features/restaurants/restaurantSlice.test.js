
import { configureStore } from "@reduxjs/toolkit";
import restaurantReducer, {
  fetchRestaurants,
} from "./restaurantSlice";

import { getRestaurants } from "../../services/restaurantService";

import {
  saveRestaurantsToStorage,
  getRestaurantsFromStorage,
} from "../../utils/restaurantStorage";

jest.mock("../../services/restaurantService", () => ({
  getRestaurants: jest.fn(),
}));

jest.mock("../../utils/restaurantStorage", () => ({
  saveRestaurantsToStorage: jest.fn(),
  getRestaurantsFromStorage: jest.fn(),
}));

const createTestStore = () =>
  configureStore({
    reducer: {
      restaurants: restaurantReducer,
    },
  });

const mockRestaurants = [
  {
    id: "restaurant-1",
    name: "Burger District",
    category: "Fast Food",
  },
  {
    id: "restaurant-2",
    name: "Sushi Corner",
    category: "Japanese",
  },
];

describe("restaurantSlice - fetchRestaurants", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should fetch restaurants from API and save them to cache", async () => {
    const store = createTestStore();

    getRestaurants.mockResolvedValue(mockRestaurants);
    getRestaurantsFromStorage.mockResolvedValue(null);
    saveRestaurantsToStorage.mockResolvedValue(true);

    await store.dispatch(fetchRestaurants());

    const state = store.getState().restaurants;

    expect(state.items).toEqual(mockRestaurants);
    expect(state.status).toBe("succeeded");
    expect(state.source).toBe("remote");
    expect(state.error).toBeNull();
    expect(state.isRefreshing).toBe(false);

    expect(getRestaurants).toHaveBeenCalledTimes(1);
    expect(saveRestaurantsToStorage).toHaveBeenCalledWith(
      mockRestaurants,
    );
  });

  test("should load cache first and then update with API data", async () => {
    const store = createTestStore();

    const cachedRestaurants = [
      {
        id: "restaurant-cache",
        name: "Cached Restaurant",
        category: "Indonesian",
      },
    ];

    getRestaurantsFromStorage.mockResolvedValue(cachedRestaurants);
    getRestaurants.mockResolvedValue(mockRestaurants);
    saveRestaurantsToStorage.mockResolvedValue(true);

    await store.dispatch(fetchRestaurants());

    const state = store.getState().restaurants;

    expect(state.items).toEqual(mockRestaurants);
    expect(state.source).toBe("remote");
    expect(state.status).toBe("succeeded");

    expect(getRestaurantsFromStorage).toHaveBeenCalledTimes(1);
    expect(getRestaurants).toHaveBeenCalledTimes(1);
    expect(saveRestaurantsToStorage).toHaveBeenCalledWith(
      mockRestaurants,
    );
  });

  test("should use cached restaurants when API request fails", async () => {
    const store = createTestStore();

    getRestaurantsFromStorage.mockResolvedValue(mockRestaurants);
    getRestaurants.mockRejectedValue(new Error("Network Error"));

    await store.dispatch(fetchRestaurants());

    const state = store.getState().restaurants;

    expect(state.items).toEqual(mockRestaurants);
    expect(state.status).toBe("succeeded");
    expect(state.source).toBe("cache");
    expect(state.error).toBeNull();
    expect(state.isRefreshing).toBe(false);

    expect(saveRestaurantsToStorage).not.toHaveBeenCalled();
  });

  test("should reject when API fails and no cache is available", async () => {
    const store = createTestStore();

    getRestaurantsFromStorage.mockResolvedValue(null);
    getRestaurants.mockRejectedValue(new Error("Network Error"));

    await store.dispatch(fetchRestaurants());

    const state = store.getState().restaurants;

    expect(state.items).toEqual([]);
    expect(state.status).toBe("failed");
    expect(state.source).toBeNull();
    expect(state.error).toBe("Network Error");
    expect(state.isRefreshing).toBe(false);
  });

  test("should handle an empty API response successfully", async () => {
    const store = createTestStore();

    getRestaurantsFromStorage.mockResolvedValue(null);
    getRestaurants.mockResolvedValue([]);
    saveRestaurantsToStorage.mockResolvedValue(true);

    await store.dispatch(fetchRestaurants());

    const state = store.getState().restaurants;

    expect(state.items).toEqual([]);
    expect(state.status).toBe("succeeded");
    expect(state.source).toBe("remote");
    expect(state.error).toBeNull();
    expect(state.isRefreshing).toBe(false);
  });

  test("should still succeed when saving restaurants to cache fails", async () => {
    const store = createTestStore();

    getRestaurantsFromStorage.mockResolvedValue(null);
    getRestaurants.mockResolvedValue(mockRestaurants);
    saveRestaurantsToStorage.mockRejectedValue(
      new Error("IndexedDB Error"),
    );

    await store.dispatch(fetchRestaurants());

    const state = store.getState().restaurants;

    expect(state.items).toEqual(mockRestaurants);
    expect(state.status).toBe("succeeded");
    expect(state.source).toBe("remote");
    expect(state.isRefreshing).toBe(false);
  });

  test("should fetch from API when reading cache fails", async () => {
    const store = createTestStore();

    getRestaurantsFromStorage.mockRejectedValue(
      new Error("IndexedDB Read Error"),
    );
    getRestaurants.mockResolvedValue(mockRestaurants);
    saveRestaurantsToStorage.mockResolvedValue(true);

    await store.dispatch(fetchRestaurants());

    const state = store.getState().restaurants;

    expect(state.items).toEqual(mockRestaurants);
    expect(state.status).toBe("succeeded");
    expect(state.source).toBe("remote");
    expect(state.isRefreshing).toBe(false);
  });

  test("should reject when both cache reading and API request fail", async () => {
    const store = createTestStore();

    getRestaurantsFromStorage.mockRejectedValue(
      new Error("IndexedDB Read Error"),
    );
    getRestaurants.mockRejectedValue(new Error("Network Error"));

    await store.dispatch(fetchRestaurants());

    const state = store.getState().restaurants;

    expect(state.items).toEqual([]);
    expect(state.status).toBe("failed");
    expect(state.source).toBeNull();
    expect(state.error).toBe("Network Error");
    expect(state.isRefreshing).toBe(false);
  });
});
