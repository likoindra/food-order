// const formatPrice = (price) =>
//   `Rp${Number(price).toLocaleString("id-ID")}`;

import { memo } from "react";
import { formatCurrency } from "../../utils/formatCurrency";

function CartItem({ item, onDecrease, onIncrease, onRemove }) {
  return (
    <article className="cart-item">
      <img src={item.image} alt={item.name} />

      <div className="cart-item-info">
        <h3>{item.name}</h3>
        <strong>{formatCurrency(item.price)}</strong>

        <div className="quantity-control">
          <button
            type="button"
            onClick={() => onDecrease(item.id)}
            aria-label={`Decrease ${item.name} quantity`}
          >
            −
          </button>

          <span>{item.quantity}</span>

          <button
            type="button"
            onClick={() => onIncrease(item.id)}
            aria-label={`Increase ${item.name} quantity`}
          >
            +
          </button>
        </div>
      </div>

      <button
        type="button"
        className="remove-button"
        onClick={() => onRemove(item.id)}
      >
        Remove
      </button>
    </article>
  );
}

export default memo(CartItem);

// export default function CartItem({ item, onDecrease, onIncrease, onRemove }) {
//   return (
//     <article className="cart-item">
//       <img src={item.image} alt={item.name} />

//       <div className="cart-item-info">
//         <h3>{item.name}</h3>
//         <strong>{formatCurrency(item.price)}</strong>

//         <div className="quantity-control">
//           <button
//             type="button"
//             onClick={onDecrease}
//             aria-label={`Decrease ${item.name} quantity`}
//           >
//             −
//           </button>

//           <span>{item.quantity}</span>

//           <button
//             type="button"
//             onClick={onIncrease}
//             aria-label={`Increase ${item.name} quantity`}
//           >
//             +
//           </button>
//         </div>
//       </div>

//       <button type="button" className="remove-button" onClick={onRemove}>
//         Remove
//       </button>
//     </article>
//   );
// }
