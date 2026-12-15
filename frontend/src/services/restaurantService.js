
import api from "./api";

import {
  saveRestaurantDetailToStorage,
  getRestaurantDetailFromStorage,
} from "../utils/restaurantStorage";

export const getRestaurants = async () => {
  const response = await api.get("/restaurants");

  return response.data.data ?? response.data;
};

export const getRestaurantById = async (restaurantId) => {
  try {
    // get restaurant detail from API
    const response = await api.get(`/restaurants/${restaurantId}`);

    const restaurant = response.data.data ?? response.data;

    try {
      await saveRestaurantDetailToStorage(restaurant);
    } catch (storageError) {
      console.warn(
        "Unable to save restaurant detail locally:",
        storageError,
      );
    }

    return restaurant;
  } catch (error) {
    console.warn(
      "Unable to fetch restaurant detail:",
      error.message,
    );

    // get cached data from storage
    try {
      const cachedRestaurant =
        await getRestaurantDetailFromStorage(restaurantId);

      if (cachedRestaurant) {
        return cachedRestaurant;
      }
    } catch (storageError) {
      console.error(
        "Unable to load cached restaurant detail:",
        storageError,
      );
    }

    throw error;
  }
};
