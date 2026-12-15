
// const formatPrice = (price) =>
//   `Rp${Number(price).toLocaleString("id-ID")}`;

import { formatCurrency } from "../../utils/formatCurrency";

export default function CartSummary({ total, onCheckout }) {
  return (
    <aside className="cart-summary">
      <h2>Order Summary</h2>

      <div className="summary-row">
        <span>Subtotal</span>
        <strong>{formatCurrency(total)}</strong>
      </div>

      <div className="summary-row">
        <span>Delivery fee</span>
        <span>Calculated at checkout</span>
      </div>

      <div className="summary-total">
        <span>Total</span>
        <strong>{formatCurrency(total)}</strong>
      </div>

      <button
        type="button"
        className="btn btn-primary checkout-button"
        onClick={onCheckout}
      >
        Continue to checkout
      </button>
    </aside>
  );
}
