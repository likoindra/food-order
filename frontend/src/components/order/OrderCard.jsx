import { Link } from "react-router-dom";
import OrderStatus from "./OrderStatus";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

export default function OrderCard({ order }) {
  return (
    <article className="order-card">
      <div className="order-card-header">
        <div className="order-id">
          <span className="order-label">ORDER ID</span>
          <strong>{order.id}</strong>
        </div>

        <OrderStatus status={order.status} />
      </div>

      <div className="order-restaurant">
        {order.restaurant?.image && (
          <img src={order.restaurant.image} alt={order.restaurant.name} />
        )}

        <div>
          <h3>{order.restaurant?.name || "Restaurant"}</h3>
          <p>{formatDate(order.createdAt)}</p>
        </div>
      </div>

      <div className="order-items">
        {order.items?.map((item) => (
          <div className="order-item" key={item.id}>
            <span>
              {item.menuName} × {item.quantity}
            </span>
            <span>{formatCurrency(item.subtotal)}</span>
          </div>
        ))}
      </div>

      <div className="order-card-footer">
        <div>
          <span>Total Payment</span>
          <strong>{formatCurrency(order.total)}</strong>
        </div>

        <Link to={`/orders/${order.id}`} className="btn btn-outline">
          View Details
        </Link>
      </div>
    </article>
  );
}
