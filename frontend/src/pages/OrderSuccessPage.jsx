
import { Link, useLocation } from "react-router-dom";
import { formatCurrency } from "../utils/formatCurrency";

export default function OrderSuccessPage() {
  const location = useLocation();
  const order = location.state?.order;

  // const formatRupiah = (value) =>
  //   `Rp${Number(value || 0).toLocaleString("id-ID")}`;

  if (!order) {
    return (
      <div className="page-container order-success">
        <h1>Order information unavailable</h1>
        <p>
          We couldn't find your order details. Please check your
          order history or return to the homepage.
        </p>
        <Link to="/" className="btn btn-primary">
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className="page-container order-success">
      <div className="success-icon">✓</div>

      <h1>Thank you for your order!</h1>

      <p>Your order has been submitted successfully.</p>

      <section className="order-details">
        <div className="order-detail-header">
          <div>
            <span>Order ID</span>
            <strong>{order.id}</strong>
          </div>

          <div>
            <span>Order Status</span>
            <strong>{order.status}</strong>
          </div>
        </div>

        <div className="order-restaurant">
          <h2>{order.restaurant?.name || "Restaurant"}</h2>
        </div>

        <div className="order-items">
          <h2>Order Summary</h2>

          {order.items?.map((item) => (
            <div className="summary-row" key={item.id}>
              <span>
                {item.menuName} × {item.quantity}
              </span>

              <strong>{formatCurrency(item.subtotal)}</strong>
            </div>
          ))}
        </div>

        <div className="order-payment">
          <div className="summary-row">
            <span>Subtotal</span>
            <strong>{formatCurrency(order.subtotal)}</strong>
          </div>

          <div className="summary-row">
            <span>Delivery fee</span>
            <strong>{formatCurrency(order.deliveryFee)}</strong>
          </div>

          <div className="summary-total">
            <span>Total</span>
            <strong>{formatCurrency(order.total)}</strong>
          </div>
        </div>
      </section>

      <Link to="/" className="btn btn-primary">
        Back to home
      </Link>
    </div>
  );
}
