import "../../styles/pages/order-detail.css";

const ORDER_STEPS = [
  {
    status: "PENDING",
    title: "Order Placed",
    description: "Your order has been received.",
  },
  {
    status: "CONFIRMED",
    title: "Order Confirmed",
    description: "Restaurant has confirmed your order.",
  },
  {
    status: "PREPARING",
    title: "Preparing",
    description: "Your food is being prepared.",
  },
  {
    status: "DELIVERING",
    title: "Delivering",
    description: "Your order is on the way.",
  },
  {
    status: "COMPLETED",
    title: "Completed",
    description: "Your order has been delivered.",
  },
];

export default function OrderStatusTimeline({ status }) {
  const currentIndex = ORDER_STEPS.findIndex(
    (step) => step.status === status
  );

  if (status === "CANCELLED") {
    return (
      <section className="order-timeline">
        <h2>Order Tracking</h2>

        <div className="timeline-cancelled">
          <span className="timeline-icon">!</span>
          <div>
            <strong>Order Cancelled</strong>
            <p>This order has been cancelled.</p>
          </div>
        </div>
      </section>
    );
  }

  if (currentIndex === -1) {
    return (
      <section className="order-timeline">
        <h2>Order Tracking</h2>
        <p>Order status is currently unavailable.</p>
      </section>
    );
  }

  return (
    <section className="order-timeline">
      <h2>Order Tracking</h2>

      <div className="timeline">
        {ORDER_STEPS.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isActive = index === currentIndex;

          return (
            <div
              key={step.status}
              className={`timeline-step ${
                isCompleted ? "completed" : ""
              } ${isActive ? "active" : ""}`}
            >
              <div className="timeline-indicator">
                {isCompleted ? "✓" : index + 1}
              </div>

              <div className="timeline-content">
                <strong>{step.title}</strong>
                <p>{step.description}</p>

                {isActive && (
                  <span className="timeline-current">
                    Current Status
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
