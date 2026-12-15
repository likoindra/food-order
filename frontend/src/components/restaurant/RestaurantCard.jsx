import { memo } from "react";
import { Link } from "react-router-dom";
import { formatCurrency } from "../../utils/formatCurrency";

function RestaurantCard({ restaurant }) {
  return (
    <Link to={`/restaurants/${restaurant.id}`} className="restaurant-card">
      <img
        src={restaurant.image}
        alt={restaurant.name}
        className="restaurant-image"
        loading="lazy"
        decoding="async"
      />

      <div className="restaurant-card-content">
        <div className="restaurant-card-heading">
          <h3>{restaurant.name}</h3>
          <span>★ {restaurant.rating}</span>
        </div>

        <p>{restaurant.category}</p>

        <small>
          {restaurant.deliveryTime} · {formatCurrency(restaurant.deliveryFee)}
        </small>
      </div>
    </Link>
  );
}

export default memo(RestaurantCard);

// export default function RestaurantCard({ restaurant }) {
//   return (
//     <Link to={`/restaurants/${restaurant.id}`} className="restaurant-card">
//       <img
//         src={restaurant.image}
//         alt={restaurant.name}
//         className="restaurant-image"
//       />

//       <div className="restaurant-card-content">
//         <div className="restaurant-card-heading">
//           <h3>{restaurant.name}</h3>
//           <span>★ {restaurant.rating}</span>
//         </div>

//         <p>{restaurant.category}</p>

//         <small>
//           {/* {restaurant.deliveryTime} · Rp
//           {Number(restaurant.deliveryFee).toLocaleString("id-ID")} */}
//           {restaurant.deliveryTime} · {formatCurrency(restaurant.deliveryFee)}
//         </small>
//       </div>
//     </Link>
//   );
// }
