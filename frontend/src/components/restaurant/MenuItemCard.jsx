import { memo } from "react";
import { formatCurrency } from "../../utils/formatCurrency";

function MenuItemCard({ menu, onAddToCart }) {
  return (
    <article className="menu-card">
      <img src={menu.image} alt={menu.name} loading="lazy" decoding="async" />

      <div className="menu-card-content">
        <h3>{menu.name}</h3>
        <p>{menu.description}</p>

        <div className="menu-card-footer">
          <strong>{formatCurrency(menu.price)}</strong>

          <button
            type="button"
            onClick={() => onAddToCart(menu)}
            className="btn btn-primary"
          >
            Add
          </button>
        </div>
      </div>
    </article>
  );
}

export default memo(MenuItemCard);

// export default function MenuItemCard({ menu, onAddToCart }) {
//   return (
//     <article className="menu-card">
//       <img src={menu.image} alt={menu.name} />

//       <div className="menu-card-content">
//         <h3>{menu.name}</h3>
//         <p>{menu.description}</p>

//         <div className="menu-card-footer">
//           <strong>
//             {/* Rp{Number(menu.price).toLocaleString("id-ID")} */}
//             {formatCurrency(menu.price)}
//           </strong>

//           <button
//             type="button"
//             onClick={() => onAddToCart(menu)}
//             className="btn btn-primary"
//           >
//             Add
//           </button>
//         </div>
//       </div>
//     </article>
//   );
// }
