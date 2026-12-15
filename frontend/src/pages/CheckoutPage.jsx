import { useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  selectCartItems,
  selectCartTotal,
  clearCart,
} from "../features/cart/cartSlice";
// import api from "../services/api";
import { formatCurrency } from "../utils/formatCurrency";
import { createOrder } from "../services/orderService";

const CHECKOUT_ATTEMPT_KEY = "foodorder_checkout_attempt";

function getCheckoutAttempt(payload) {
  const fingerprint = JSON.stringify(payload);

  try {
    const storedAttempt = sessionStorage.getItem(CHECKOUT_ATTEMPT_KEY);

    if (storedAttempt) {
      const parsedAttempt = JSON.parse(storedAttempt);

      if (parsedAttempt.fingerprint === fingerprint) {
        return parsedAttempt.idempotencyKey;
      }
    }

    const idempotencyKey = crypto.randomUUID();

    sessionStorage.setItem(
      CHECKOUT_ATTEMPT_KEY,
      JSON.stringify({
        fingerprint,
        idempotencyKey,
      }),
    );

    return idempotencyKey;
  } catch (error) {
    throw new Error(
      "Unable to initialize checkout. Please enable session storage and try again.",
    );
  }
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const restaurantId = useSelector((state) => state.cart.restaurantId);
  const isSubmittingRef = useRef(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
  });

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) setError("");
  };

  // const handleSubmit = async (event) => {
  //   event.preventDefault();

  //   if (items.length === 0) {
  //     setError("Your cart is empty.");
  //     return;
  //   }

  //   if (!restaurantId) {
  //     setError("Restaurant information is missing.");
  //     return;
  //   }

  //   if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
  //     setError("Please complete all checkout fields.");
  //     return;
  //   }

  //   const payload = {
  //     restaurantId,
  //     customerName: form.name.trim(),
  //     customerPhone: form.phone.trim(),
  //     customerAddress: form.address.trim(),
  //     items: items.map((item) => ({
  //       menuId: item.id,
  //       quantity: item.quantity,
  //     })),
  //   };

  //   try {
  //     setIsSubmitting(true);
  //     setError("");

  //     // const response = await api.post("/orders", payload);

  //     const response = await createOrder(payload);

  //     const order = response.data;

  //     // clear cart after successfully create order
  //     dispatch(clearCart());

  //     navigate("/order-success", {
  //       state: { order },
  //     });
  //   } catch (error) {
  //     console.error("Create order failed. Please try again");

  //     setError(
  //       error.response?.data?.message ||
  //         "Unable to place your order. Please try again.",
  //     );
  //   } finally {
  //     setIsSubmitting(false);
  //   }
  // };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmittingRef.current) return;

    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (!restaurantId) {
      setError("Restaurant information is missing.");
      return;
    }

    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      setError("Please complete all checkout fields.");
      return;
    }

    if (!navigator.onLine) {
      setError(
        "You are currently offline. Please reconnect to the internet before placing your order.",
      );
      return;
    }

    const payload = {
      restaurantId,
      customerName: form.name.trim(),
      customerPhone: form.phone.trim(),
      customerAddress: form.address.trim(),
      items: items.map((item) => ({
        menuId: item.id,
        quantity: item.quantity,
      })),
    };

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setError("");

    try {
      const idempotencyKey = getCheckoutAttempt(payload);

      const response = await createOrder(payload, idempotencyKey);

      const order = response.data;

      if (!order?.id) {
        throw new Error("The server response did not contain a valid order.");
      }

      // Clear the cart only after receiving a confirmed order.
      dispatch(clearCart());

      sessionStorage.removeItem(CHECKOUT_ATTEMPT_KEY);

      navigate("/order-success", {
        state: { order },
      });
    } catch (error) {
      console.error("Create order failed:", error);

      if (!navigator.onLine || !error.response) {
        setError(
          "We couldn't confirm your order because of a connection problem. Your cart is safe. Please reconnect and try again.",
        );
      } else if (error.response.status === 409) {
        setError(
          error.response.data?.message ||
            "This checkout attempt conflicts with an existing request. Please contact support before trying again.",
        );
      } else {
        setError(
          error.response.data?.message ||
            "Unable to place your order. Please try again.",
        );
      }
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="page-container">
        <h1>Your cart is empty</h1>
        <Link to="/">Browse restaurants</Link>
      </div>
    );
  }

  return (
    <div className="page-container checkout-page">
      <h1>Checkout</h1>

      <form className="checkout-form" onSubmit={handleSubmit}>
        <section>
          <h2>Delivery Information</h2>

          <label>
            Full name
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your full name"
              required
            />
          </label>

          <label>
            Phone number
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="08xxxxxxxxxx"
              type="tel"
              required
            />
          </label>

          <label>
            Delivery address
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Enter your complete address"
              rows={4}
              required
            />
          </label>
        </section>

        <section className="checkout-total">
          <h2>Order Summary</h2>

          {items.map((item) => (
            <div className="summary-row" key={item.id}>
              <span>
                {item.name} × {item.quantity}
              </span>
              <strong>{formatCurrency(item.price * item.quantity)}</strong>
            </div>
          ))}

          <div className="summary-total">
            <span>Subtotal</span>
            <strong>{formatCurrency(total)}</strong>
          </div>
        </section>

        {error && <p className="error-message">{error}</p>}

        <button
          className="btn btn-primary"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Placing Order..." : "Place Order"}
        </button>
      </form>
    </div>
  );
}
