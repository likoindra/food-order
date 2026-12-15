export default function OrderStatus({ status }) {
    const statusLabel = {
        PENDING: "Pending",
        CONFIRMED: "Confirmed",
        PREPARING: "Preparing",
        DELIVERING: "Delivering",
        COMPLETED: "Completed",
        CANCELLED: "Cancelled",
    }

    return (
        <span className={`order-status status-${status?.toLowerCase()}`}>
            { statusLabel[status] || status }
        </span>
    )
} 