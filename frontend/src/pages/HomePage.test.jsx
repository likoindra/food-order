
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import HomePage from "./HomePage";
import restaurantReducer from "../features/restaurants/restaurantSlice";

import { getRestaurants } from "../services/restaurantService";
import {
  getRestaurantsFromStorage,
  saveRestaurantsToStorage,
} from "../utils/restaurantStorage";

// Mock RestaurantCard to focus tests on HomePage behavior.
jest.mock("../components/restaurant/RestaurantCard", () => {
  return function MockRestaurantCard({ restaurant }) {
    return (
      <div data-testid="restaurant-card">
        {restaurant.name}
      </div>
    );
  };
});

// Mock API and IndexedDB services.
jest.mock("../services/restaurantService", () => ({
  getRestaurants: jest.fn(),
}));

jest.mock("../utils/restaurantStorage", () => ({
  getRestaurantsFromStorage: jest.fn(),
  saveRestaurantsToStorage: jest.fn(),
}));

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

const createTestStore = (preloadedRestaurants = {}) => {
  return configureStore({
    reducer: {
      restaurants: restaurantReducer,
    },
    preloadedState: {
      restaurants: {
        items: [],
        status: "idle",
        error: null,
        source: null,
        isRefreshing: false,
        ...preloadedRestaurants,
      },
    },
  });
};

const renderHomePage = (store) => {
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </Provider>,
  );
};

const setBrowserOnlineStatus = (online) => {
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    value: online,
  });
};

describe("HomePage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setBrowserOnlineStatus(true);

    getRestaurantsFromStorage.mockResolvedValue(null);
    saveRestaurantsToStorage.mockResolvedValue(true);
  });

  test("should display restaurant list when data is available", () => {
    const store = createTestStore({
      items: mockRestaurants,
      status: "succeeded",
      source: "remote",
    });

    renderHomePage(store);

    expect(screen.getByText("Burger District")).toBeInTheDocument();
    expect(screen.getByText("Sushi Corner")).toBeInTheDocument();
  });

  test("should display cache information when source is cache", () => {
    const store = createTestStore({
      items: mockRestaurants,
      status: "succeeded",
      source: "cache",
    });

    renderHomePage(store);

    expect(
      screen.getByText(
        "Showing saved restaurant data. Information may not be up to date.",
      ),
    ).toBeInTheDocument();

    expect(screen.getByText("Refresh Data")).toBeInTheDocument();
  });

  test("should display offline message and keep cached restaurants visible", () => {
    setBrowserOnlineStatus(false);

    const store = createTestStore({
      items: mockRestaurants,
      status: "succeeded",
      source: "cache",
    });

    renderHomePage(store);

    expect(
      screen.getByText(
        "You are currently offline. Showing saved restaurant data.",
      ),
    ).toBeInTheDocument();

    expect(screen.getByText("Burger District")).toBeInTheDocument();
    expect(screen.getByText("Sushi Corner")).toBeInTheDocument();
  });

  test("should display updating message while refreshing existing data", () => {
    const store = createTestStore({
      items: mockRestaurants,
      status: "succeeded",
      source: "cache",
      isRefreshing: true,
    });

    renderHomePage(store);

    expect(
      screen.getByText("Updating restaurant data..."),
    ).toBeInTheDocument();

    expect(screen.getByText("Burger District")).toBeInTheDocument();
  });

  test("should display loading message when restaurants are loading", () => {
    const store = createTestStore({
      status: "loading",
    });

    renderHomePage(store);

    expect(
      screen.getByText("Loading restaurants..."),
    ).toBeInTheDocument();
  });

  test("should display error message and retry button when loading fails", () => {
    const store = createTestStore({
      status: "failed",
      error: "Network Error",
    });

    renderHomePage(store);

    expect(screen.getByText("Network Error")).toBeInTheDocument();
    expect(screen.getByText("Try Again")).toBeInTheDocument();
  });

  test("should retry fetching restaurants when Try Again is clicked", async () => {
    getRestaurantsFromStorage.mockResolvedValue(null);
    getRestaurants.mockResolvedValue(mockRestaurants);

    const store = createTestStore({
      status: "failed",
      error: "Network Error",
    });

    renderHomePage(store);

    fireEvent.click(screen.getByText("Try Again"));

    await waitFor(() => {
      expect(screen.getByText("Burger District")).toBeInTheDocument();
    });

    expect(getRestaurants).toHaveBeenCalledTimes(1);
    expect(store.getState().restaurants.source).toBe("remote");
  });

  test("should fetch restaurants again when browser comes online", async () => {
    setBrowserOnlineStatus(false);

    getRestaurantsFromStorage.mockResolvedValue(mockRestaurants);
    getRestaurants.mockResolvedValue(mockRestaurants);

    const store = createTestStore({
      items: mockRestaurants,
      status: "succeeded",
      source: "cache",
    });

    renderHomePage(store);

    expect(
      screen.getByText(
        "You are currently offline. Showing saved restaurant data.",
      ),
    ).toBeInTheDocument();

    setBrowserOnlineStatus(true);
    fireEvent(window, new Event("online"));

    await waitFor(() => {
      expect(store.getState().restaurants.source).toBe("remote");
    });

    expect(getRestaurants).toHaveBeenCalledTimes(1);
  });

  test("should display empty state when API returns no restaurants", () => {
    const store = createTestStore({
      items: [],
      status: "succeeded",
      source: "remote",
    });

    renderHomePage(store);

    expect(screen.getByText("No restaurants found.")).toBeInTheDocument();
    expect(screen.queryByTestId("restaurant-card")).not.toBeInTheDocument();
  });
});
