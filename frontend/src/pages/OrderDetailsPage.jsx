import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import OrderStatus from "../components/order/OrderStatus";
import "../styles/pages/order-detail.css";
import OrderStatusTimeline from "../components/order/OrderStatusTimeline";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatDate";
import { getOrderById } from "../services/orderService";

export default function OrderDetailsPage() {
  const { orderId } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchOrderDetails = async () => {
      try {
        setLoading(true);
        setError("");
        setNotFound(false);
        setOrder(null);

        const response = await getOrderById(orderId, {
          signal: controller.signal,
        });

        if (!response.success || !response.data) {
          throw new Error("Failed to retrieve order details.");
        }

        setOrder(response.data);
      } catch (err) {
        if (
          controller.signal.aborted ||
          err.name === "CanceledError" ||
          err.code === "ERR_CANCELED"
        ) {
          return;
        }

        if (err.response?.status === 404) {
          setNotFound(true);
        } else if (!err.response) {
          setError(
            "Unable to connect to the server. Please check your internet connection.",
          );
        } else if (err.response.status === 401) {
          setError("Your session may have expired. Please sign in again.");
        } else if (err.response.status >= 500) {
          setError(
            "Something went wrong on our server. Please try again later.",
          );
        } else if (err.response.status === 400) {
          setError("Invalid request. Please check your input.");
        } else if (err.response.status === 403) {
          setError("You do not have permission to access these orders.");
        } else {
          setError(
            err.response.data?.message ||
              "Unable to load order details. Please try again.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchOrderDetails();

    return () => controller.abort();
  }, [orderId, retryCount]);

  if (loading) {
    return (
      <main className="page-container order-details-page">
        <div className="order-details-state">
          <p>Loading order details...</p>
        </div>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="page-container order-details-page">
        <div className="order-details-state">
          <h2>Order Not Found</h2>
          <p>The order you're looking for does not exist.</p>
          <Link to="/orders" className="btn btn-primary">
            Back to My Orders
          </Link>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="page-container order-details-page">
        <div className="order-details-state error-message">
          <h2>Unable to Load Order</h2>
          <p>{error}</p>

          <button
            className="btn btn-primary"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try Again
          </button>

          <Link to="/orders" className="back-link">
            Back to My Orders
          </Link>
        </div>
      </main>
    );
  }

  if (!order) return null;

  return (
    <main className="page-container order-details-page">
      <Link to="/orders" className="back-link">
        ← Back to My Orders
      </Link>

      <div className="order-details-header">
        <div>
          <span className="eyebrow">ORDER DETAILS</span>
          <h1>Order Information</h1>
          <p>{order.id}</p>
        </div>

        <OrderStatus status={order.status} />
      </div>

      <OrderStatusTimeline status={order.status} />

      <section className="order-details-card">
        <h2>Restaurant Information</h2>

        <div className="details-restaurant">
          {order.restaurant?.image && (
            <img src={order.restaurant.image} alt={order.restaurant.name} />
          )}

          <div>
            <h3>{order.restaurant?.name || "Restaurant"}</h3>
            <p>Ordered on {formatDate(order.createdAt, { month: "long" })}</p>
          </div>
        </div>
      </section>

      <section className="order-details-card">
        <h2>Customer Information</h2>

        <div className="customer-details">
          <div>
            <span>Customer Name</span>
            <strong>{order.customerName}</strong>
          </div>

          <div>
            <span>Phone Number</span>
            <strong>{order.customerPhone}</strong>
          </div>

          <div>
            <span>Delivery Address</span>
            <strong>{order.customerAddress}</strong>
          </div>
        </div>
      </section>

      <section className="order-details-card">
        <h2>Order Items</h2>

        <div className="details-items">
          {order.items?.map((item) => (
            <div className="details-item" key={item.id}>
              <div>
                <strong>{item.menuName}</strong>
                <p>
                  {formatCurrency(item.price)} × {item.quantity}
                </p>
              </div>

              <strong>{formatCurrency(item.subtotal)}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="order-details-card payment-card">
        <h2>Payment Summary</h2>

        <div className="payment-row">
          <span>Subtotal</span>
          <span>{formatCurrency(order.subtotal)}</span>
        </div>

        <div className="payment-row">
          <span>Delivery Fee</span>
          <span>{formatCurrency(order.deliveryFee)}</span>
        </div>

        <div className="payment-total">
          <strong>Total Payment</strong>
          <strong>{formatCurrency(order.total)}</strong>
        </div>
      </section>
    </main>
  );
}
