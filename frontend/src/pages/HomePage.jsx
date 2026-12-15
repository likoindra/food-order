import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import RestaurantCard from "../components/restaurant/RestaurantCard";
import {
  fetchRestaurants,
  selectRestaurants,
  selectRestaurantStatus,
  selectRestaurantError,
  selectRestaurantSource,
  selectRestaurantIsRefreshing,
} from "../features/restaurants/restaurantSlice";

const categories = ["All", "Fast Food", "Japanese", "Indonesian", "Coffee"];

export default function HomePage() {
  const dispatch = useDispatch();

  const restaurants = useSelector(selectRestaurants);
  const status = useSelector(selectRestaurantStatus);
  const error = useSelector(selectRestaurantError);
  const source = useSelector(selectRestaurantSource);
  const isRefreshing = useSelector(selectRestaurantIsRefreshing);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isOnline, setIsOnline] = useState(
    () => typeof navigator !== "undefined" && navigator.onLine,
  );

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchRestaurants());
    }
  }, [dispatch, status]);

  // Handle internet connection changes
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      dispatch(fetchRestaurants());
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [dispatch]);

  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((restaurant) => {
      const matchesSearch = restaurant.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" || restaurant.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [restaurants, search, selectedCategory]);

  const handleRetry = () => {
    dispatch(fetchRestaurants());
  };

  return (
    <div className="page-container">
      <section className="hero">
        <div>
          <span className="eyebrow">FOOD DELIVERY MADE EASY</span>
          <h1>Good food, delivered to your door.</h1>
          <p>Discover restaurants and order your favorite meals.</p>
        </div>
      </section>

      <section className="restaurant-section">
        <div className="section-heading">
          <div>
            <h2>Explore restaurants</h2>
            <p>Find something delicious today.</p>
          </div>

          <input
            type="search"
            placeholder="Search restaurants..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="search-input"
          />
        </div>

        <div className="category-list">
          {categories.map((category) => (
            <button
              key={category}
              className={
                selectedCategory === category
                  ? "category-button active"
                  : "category-button"
              }
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {!isOnline && (
          <div className="offline-message">
            <p>You are currently offline. Showing saved restaurant data.</p>
          </div>
        )}

        {source === "cache" && isOnline && (
          <div className="cache-message">
            <p>
              Showing saved restaurant data. Information may not be up to date.
            </p>
            {!isRefreshing && (
              <button onClick={handleRetry}>Refresh Data</button>
            )}
          </div>
        )}

        {isRefreshing && restaurants.length > 0 && (
          <p>Updating restaurant data...</p>
        )}

        {status === "loading" && restaurants.length === 0 && (
          <p>Loading restaurants...</p>
        )}

        {status === "failed" && restaurants.length === 0 && (
          <div className="error-message">
            <p>
              {error ||
                "Unable to load restaurants. Please check your internet connection and try again."}
            </p>
            <button onClick={handleRetry}>Try Again</button>
          </div>
        )}

        {status === "succeeded" && (
          <div className="restaurant-grid">
            {filteredRestaurants.length > 0 ? (
              filteredRestaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))
            ) : (
              <p>No restaurants found.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
