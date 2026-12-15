import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, clearCart } from "../features/cart/cartSlice";
// import api from "../services/api";
import MenuItemCard from "../components/restaurant/MenuItemCard";
import { getRestaurantById } from "../services/restaurantService";

export default function RestaurantPage() {
  const { restaurantId } = useParams();
  const dispatch = useDispatch();

  const cartRestaurantId = useSelector((state) => state.cart.restaurantId);

  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const getRestaurant = async () => {
      try {
        setLoading(true);

        // const response = await api.get(`/restaurants/${restaurantId}`);

        // const data = response.data.data ?? response.data;
        const data = await getRestaurantById(restaurantId);

        if (isMounted) setRestaurant(data);
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || "Unable to load restaurant.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    getRestaurant();

    return () => {
      isMounted = false;
    };
  }, [restaurantId]);

  const handleAddToCart = useCallback(
    (menu) => {
      if (!restaurant?.id || !menu?.id) {
        console.error("Restaurant or menu data is invalid", {
          restaurant,
          menu,
        });
        return;
      }

      if (cartRestaurantId && cartRestaurantId !== restaurant.id) {
        const shouldReplace = window.confirm(
          "Your cart contains items from another restaurant. Clear it and add this item?",
        );

        if (!shouldReplace) return;

        dispatch(clearCart());
      }

      dispatch(
        addToCart({
          menu,
          restaurantId: restaurant.id,
        }),
      );
    },
    [restaurant, cartRestaurantId, dispatch],
  );

  // const handleAddToCart = (menu) => {
  //   if (!restaurant?.id || !menu?.id) {
  //     console.error("Restaurant or menu data is invalid", {
  //       restaurant,
  //       menu,
  //     });
  //     return;
  //   }

  //   if (cartRestaurantId && cartRestaurantId !== restaurant.id) {
  //     const shouldReplace = window.confirm(
  //       "Your cart contains items from another restaurant. Clear it and add this item?",
  //     );

  //     if (!shouldReplace) return;

  //     // dispatch({ type: "cart/clearCart" });
  //     dispatch(clearCart());
  //   }

  //   dispatch(
  //     addToCart({
  //       menu,
  //       restaurantId: restaurant.id,
  //     })
  //   );

  //   // const result = dispatch(
  //   //   addToCart({
  //   //     menu,
  //   //     restaurantId: restaurant.id,
  //   //   }),
  //   // );

  //   // console.log("DISPATCH RESULT:", result);
  // };

  if (loading) return <p className="page-container">Loading...</p>;
  // if (error) return <p className="page-container">{error}</p>;
  if (error) {
    return (
      <div className="page-container">
        <p className="error-message">
          Unable to load this restaurant. Please check your internet connection
          and try again.
        </p>
      </div>
    );
  }
  if (!restaurant) return null;

  return (
    <div className="page-container">
      <section className="restaurant-detail-header">
        <img src={restaurant.image} alt={restaurant.name} />

        <div>
          <span className="eyebrow">{restaurant.category}</span>
          <h1>{restaurant.name}</h1>
          <p>{restaurant.description}</p>
          <p>
            ★ {restaurant.rating} · {restaurant.deliveryTime}
          </p>
        </div>
      </section>

      <section className="menu-section">
        <h2>Menu</h2>

        <div className="menu-grid">
          {(restaurant.menus || []).map((menu) => (
            <MenuItemCard
              key={menu.id}
              menu={menu}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
