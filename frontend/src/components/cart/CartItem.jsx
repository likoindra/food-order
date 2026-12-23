
import { memo } from "react";
import { formatCurrency } from "../../utils/formatCurrency";

const MAX_QUANTITY = 99;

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
            disabled={item.quantity <= 1}
            aria-label={`Decrease ${item.name} quantity`}
          >
            −
          </button>

          <span aria-live="polite">{item.quantity}</span>

          <button
            type="button"
            onClick={() => onIncrease(item.id)}
            disabled={item.quantity >= MAX_QUANTITY}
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
        aria-label={`Remove ${item.name} from cart`}
      >
        Remove
      </button>
    </article>
  );
}

export default memo(CartItem);
