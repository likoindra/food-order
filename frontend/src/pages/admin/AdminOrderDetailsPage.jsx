import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getAdminOrderById,
  updateAdminOrderStatus,
} from "../../services/adminService";
import "../../styles/admin/admin-order-details.css";

const ORDER_STATUS_CONFIG = {
  PENDING: { label: "Pending", className: "pending" },
  CONFIRMED: { label: "Confirmed", className: "confirmed" },
  PREPARING: { label: "Preparing", className: "preparing" },
  DELIVERING: { label: "Delivering", className: "delivering" },
  COMPLETED: { label: "Completed", className: "completed" },
  CANCELLED: { label: "Cancelled", className: "cancelled" },
};

const ALLOWED_STATUS_TRANSITIONS = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["DELIVERING", "CANCELLED"],
  DELIVERING: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsedDate);
};

export default function AdminOrderDetailsPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // State untuk update status.
  const [selectedStatus, setSelectedStatus] = useState("");
  const [updating, setUpdating] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [statusSuccess, setStatusSuccess] = useState("");

  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchOrderDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getAdminOrderById(orderId);

        if (!isMounted) return;

        setOrder(result);
      } catch (err) {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to retrieve order details.",
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (orderId) {
      fetchOrderDetails();
    } else {
      setError("Order ID is missing.");
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [orderId, retryKey]);

  const handleRetry = () => {
    setRetryKey((prev) => prev + 1);
  };

  const handleBack = () => {
    navigate("/admin/orders");
  };

  const handleUpdateStatus = async () => {
    if (!selectedStatus || updating) return;

    try {
      setUpdating(true);
      setStatusError("");
      setStatusSuccess("");

      const updatedOrder = await updateAdminOrderStatus(
        orderId,
        selectedStatus,
      );

      // Gunakan data order terbaru dari response API.
      setOrder(updatedOrder);
      setSelectedStatus("");

      setStatusSuccess("Order status updated successfully.");
    } catch (err) {
      setStatusError(
        err.response?.data?.message ||
          err.message ||
          "Failed to update order status.",
      );
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-order-details-page">
        <div className="admin-order-details-state">
          <div className="admin-order-details-spinner" />
          <p>Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="admin-order-details-page">
        <div
          className="admin-order-details-state admin-order-details-error"
          role="alert"
        >
          <h2>Unable to load order</h2>
          <p>{error || "Order not found."}</p>

          {orderId && (
            <button
              type="button"
              className="admin-order-retry-button"
              onClick={handleRetry}
            >
              Try Again
            </button>
          )}

          <button type="button" onClick={handleBack}>
            Back to Orders
          </button>
        </div>
      </div>
    );
  }

  const status =
    ORDER_STATUS_CONFIG[order.status] || ORDER_STATUS_CONFIG.PENDING;

  const items = order.items || [];

  const allowedStatuses = ALLOWED_STATUS_TRANSITIONS[order.status] || [];

  return (
    <div className="admin-order-details-page">
      {/* Page Header */}
      <div className="admin-order-details-header">
        <div>
          <button
            type="button"
            className="admin-order-back-button"
            onClick={handleBack}
          >
            <span aria-hidden="true">←</span>
            Back to Orders
          </button>

          <h1>Order Details</h1>
          <p>View complete information about this customer order.</p>
        </div>

        <span className={`admin-order-status ${status.className}`}>
          {status.label}
        </span>
      </div>

      {/* Order Overview */}
      <section className="admin-order-detail-card">
        <div className="admin-order-detail-card-header">
          <div>
            <h2>Order Information</h2>
            <p>Basic information about this order.</p>
          </div>
        </div>

        <div className="admin-order-info-grid">
          <div className="admin-order-info-item">
            <span>Order ID</span>
            <strong className="admin-order-detail-id">#{order.id}</strong>
          </div>

          <div className="admin-order-info-item">
            <span>Order Date</span>
            <strong>{formatDate(order.createdAt)}</strong>
          </div>

          <div className="admin-order-info-item">
            <span>Order Status</span>
            <strong>{status.label}</strong>
          </div>
        </div>
      </section>

      {/* Order Status Management */}
      <section className="admin-order-detail-card admin-order-status-management">
        <div className="admin-order-detail-card-header">
          <div>
            <h2>Order Status Management</h2>
            <p>Update the current status of this order.</p>
          </div>
        </div>

        {allowedStatuses.length > 0 ? (
          <>
            <div className="admin-order-status-form">
              <div className="admin-order-status-field">
                <label htmlFor="order-status-select">New Order Status</label>

                <select
                  id="order-status-select"
                  value={selectedStatus}
                  onChange={(event) => {
                    setSelectedStatus(event.target.value);
                    setStatusError("");
                    setStatusSuccess("");
                  }}
                  disabled={updating}
                >
                  <option value="">Select new status</option>

                  {allowedStatuses.map((nextStatus) => (
                    <option key={nextStatus} value={nextStatus}>
                      {ORDER_STATUS_CONFIG[nextStatus].label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="admin-order-update-status-button"
                onClick={handleUpdateStatus}
                disabled={!selectedStatus || updating}
              >
                {updating ? "Updating..." : "Update Status"}
              </button>
            </div>

            {statusError && (
              <p className="admin-order-status-message error">{statusError}</p>
            )}

            {statusSuccess && (
              <p className="admin-order-status-message success">
                {statusSuccess}
              </p>
            )}
          </>
        ) : (
          <div className="admin-order-status-final">
            This order has reached a final status. No further changes are
            available.
          </div>
        )}
      </section>

      {/* Customer and Restaurant */}
      <div className="admin-order-detail-two-columns">
        <section className="admin-order-detail-card">
          <div className="admin-order-detail-card-header">
            <div>
              <h2>Customer Information</h2>
              <p>Customer contact and delivery details.</p>
            </div>
          </div>

          <div className="admin-order-info-list">
            <div className="admin-order-info-item">
              <span>Customer Name</span>
              <strong>{order.customerName || "-"}</strong>
            </div>

            <div className="admin-order-info-item">
              <span>Phone Number</span>
              <strong>{order.customerPhone || "-"}</strong>
            </div>

            <div className="admin-order-info-item">
              <span>Delivery Address</span>
              <strong className="admin-order-address">
                {order.customerAddress || "-"}
              </strong>
            </div>
          </div>
        </section>

        <section className="admin-order-detail-card">
          <div className="admin-order-detail-card-header">
            <div>
              <h2>Restaurant Information</h2>
              <p>Restaurant handling this order.</p>
            </div>
          </div>

          <div className="admin-order-info-list">
            <div className="admin-order-info-item">
              <span>Restaurant Name</span>
              <strong>{order.restaurant?.name || "-"}</strong>
            </div>

            {order.restaurant?.address && (
              <div className="admin-order-info-item">
                <span>Restaurant Address</span>
                <strong className="admin-order-address">
                  {order.restaurant.address}
                </strong>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Order Items */}
      <section className="admin-order-detail-card">
        <div className="admin-order-detail-card-header">
          <div>
            <h2>Order Items</h2>
            <p>{items.length} different menu items in this order.</p>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="admin-order-items-empty">
            No items found for this order.
          </div>
        ) : (
          <>
            <div className="admin-order-items-desktop">
              <table className="admin-order-items-table">
                <thead>
                  <tr>
                    <th>Menu</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>

                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.menuName}</strong>
                      </td>
                      <td>{formatCurrency(item.price)}</td>
                      <td>{item.quantity}</td>
                      <td className="admin-order-item-subtotal">
                        {formatCurrency(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="admin-order-items-mobile">
              {items.map((item) => (
                <article className="admin-order-item-card" key={item.id}>
                  <div className="admin-order-item-card-header">
                    <strong>{item.menuName}</strong>
                    <strong>{formatCurrency(item.subtotal)}</strong>
                  </div>

                  <div className="admin-order-item-card-details">
                    <span>Price: {formatCurrency(item.price)}</span>
                    <span>Quantity: {item.quantity}</span>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Payment Summary */}
      <section className="admin-order-detail-card admin-order-payment-card">
        <div className="admin-order-detail-card-header">
          <div>
            <h2>Payment Summary</h2>
            <p>Summary of the order payment.</p>
          </div>
        </div>

        <div className="admin-order-payment-summary">
          <div className="admin-order-payment-row">
            <span>Subtotal</span>
            <strong>{formatCurrency(order.subtotal)}</strong>
          </div>

          <div className="admin-order-payment-row">
            <span>Delivery Fee</span>
            <strong>{formatCurrency(order.deliveryFee)}</strong>
          </div>

          <div className="admin-order-payment-total">
            <span>Total Payment</span>
            <strong>{formatCurrency(order.total)}</strong>
          </div>
        </div>
      </section>
    </div>
  );
}
