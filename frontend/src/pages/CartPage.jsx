import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  selectCartItems,
  selectCartTotal,
} from "../features/cart/cartSlice";
import CartItem from "../components/cart/CartItem";
import CartSummary from "../components/cart/CartSummary";
import { useCallback } from "react";

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);

  const handleDecrease = useCallback(
    (itemId) => dispatch(decreaseQuantity(itemId)),
    [dispatch],
  );

  const handleIncrease = useCallback(
    (itemId) => dispatch(increaseQuantity(itemId)),
    [dispatch],
  );

  const handleRemove = useCallback(
    (itemId) => dispatch(removeFromCart(itemId)),
    [dispatch],
  );

  // const formatPrice = (price) => `Rp${Number(price).toLocaleString("id-ID")}`;

  if (items.length === 0) {
    return (
      <div className="empty-cart page-container">
        <h1>Your cart is empty</h1>
        <p>Explore restaurants and find something delicious.</p>
        <Link to="/" className="btn btn-primary">
          Browse restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="page-container">
      <h1>Your Cart</h1>

      <div className="cart-layout">
        <section className="cart-items">
          {items.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onDecrease={handleDecrease}
              onIncrease={handleIncrease}
              onRemove={handleRemove}
            />
          ))}
        </section>

        <CartSummary total={total} onCheckout={() => navigate("/checkout")} />
      </div>
    </div>
  );
}
