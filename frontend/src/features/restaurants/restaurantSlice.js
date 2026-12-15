import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getRestaurants } from "../../services/restaurantService";
import {
  saveRestaurantsToStorage,
  getRestaurantsFromStorage,
} from "../../utils/restaurantStorage";

export const fetchRestaurants = createAsyncThunk(
  "restaurants/fetchRestaurants",
  async (_, { dispatch, rejectWithValue }) => {
    let cachedRestaurants = null;

    // 1. Load cached restaurants first.
    try {
      cachedRestaurants = await getRestaurantsFromStorage();

      if (cachedRestaurants !== null) {
        dispatch(cacheRestaurantsLoaded(cachedRestaurants));
      }
    } catch (storageError) {
      console.warn("Unable to load cached restaurants:", storageError);
    }

    // 2. Try to fetch the latest restaurants from API.
    try {
      const restaurants = await getRestaurants();

      if (!Array.isArray(restaurants)) {
        throw new Error("Invalid restaurants response format");
      }

      // 3. Update local cache after a successful API response.
      try {
        await saveRestaurantsToStorage(restaurants);
      } catch (storageError) {
        console.warn("Unable to save restaurants locally:", storageError);
      }

      return {
        restaurants,
        source: "remote",
      };
    } catch (error) {
      console.warn("Unable to fetch restaurants from API:", error.message);

      // 4. Keep using cached data if the API request fails.
      if (cachedRestaurants !== null) {
        return {
          restaurants: cachedRestaurants,
          source: "cache",
        };
      }

      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch restaurants",
      );
    }
  },
);

const restaurantSlice = createSlice({
  name: "restaurants",
  initialState: {
    items: [],
    status: "idle",
    error: null,
    source: null,
    isRefreshing: false,
  },
  reducers: {
    cacheRestaurantsLoaded: (state, action) => {
      state.items = action.payload;
      state.status = "succeeded";
      state.source = "cache";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRestaurants.pending, (state) => {
        state.isRefreshing = true;
        state.error = null;

        // Keep the existing data visible while refreshing.
        if (state.items.length === 0) {
          state.status = "loading";
        } else {
          state.status = "succeeded";
        }
      })
      .addCase(fetchRestaurants.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload.restaurants;
        state.source = action.payload.source;
        state.error = null;
        state.isRefreshing = false;
      })
      // .addCase(fetchRestaurants.rejected, (state, action) => {
      //   state.status =
      //     state.items.length > 0 ? "succeeded" : "failed";
      //   state.error = action.payload;
      //   state.isRefreshing = false;
      // });
      .addCase(fetchRestaurants.rejected, (state, action) => {
        state.status = state.items.length > 0 ? "succeeded" : "failed";

        state.error = action.payload;
        state.isRefreshing = false;

        if (state.items.length === 0) {
          state.source = null;
        }
      });
  },
});

export const { cacheRestaurantsLoaded } = restaurantSlice.actions;

export const selectRestaurants = (state) => state.restaurants.items;
export const selectRestaurantStatus = (state) => state.restaurants.status;
export const selectRestaurantError = (state) => state.restaurants.error;
export const selectRestaurantSource = (state) => state.restaurants.source;
export const selectRestaurantIsRefreshing = (state) =>
  state.restaurants.isRefreshing;

export default restaurantSlice.reducer;
