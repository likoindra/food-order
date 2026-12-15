import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAdminOrders } from "../../services/adminService";
import "../../styles/admin/admin-orders.css";

const ORDER_STATUS_CONFIG = {
  PENDING: { label: "Pending", className: "pending" },
  CONFIRMED: { label: "Confirmed", className: "confirmed" },
  PREPARING: { label: "Preparing", className: "preparing" },
  DELIVERING: { label: "Delivering", className: "delivering" },
  COMPLETED: { label: "Completed", className: "completed" },
  CANCELLED: { label: "Cancelled", className: "cancelled" },
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
};

export default function AdminOrdersPage() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [retryKey, setRetryKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Debounce search input
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  // Fetch orders
  useEffect(() => {
    let isMounted = true;

    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getAdminOrders({
          page,
          limit,
          search,
          status: statusFilter || undefined,
        });

        if (!isMounted) return;

        setOrders(result.data);
        setPagination(result.pagination);
      } catch (err) {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to retrieve orders.",
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      isMounted = false;
    };
  }, [page, limit, search, statusFilter, retryKey]);

  const handleRetry = () => {
    setRetryKey((prev) => prev + 1);
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatusFilter("");
    setPage(1);
  };

  const handleStatusChange = (event) => {
    setStatusFilter(event.target.value);
    setPage(1);
  };

  const handleViewDetails = (orderId) => {
    navigate(`/admin/orders/${orderId}`);
  };

  const handlePageChange = (nextPage) => {
    if (!pagination) return;

    if (nextPage < 1 || nextPage > pagination.totalPages) {
      return;
    }

    setPage(nextPage);
  };

  const handleLimitChange = (event) => {
    setLimit(Number(event.target.value));
    setPage(1);
  };

  const getPageNumbers = () => {
    if (!pagination) return [];

    const totalPages = pagination.totalPages;
    const maxVisiblePages = 5;

    let startPage = Math.max(1, page - 2);
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    startPage = Math.max(1, endPage - maxVisiblePages + 1);

    return Array.from(
      { length: endPage - startPage + 1 },
      (_, index) => startPage + index,
    );
  };

  return (
    <div className="admin-orders-page">
      <div className="admin-orders-header">
        <div>
          <h1>Order Management</h1>
          <p>Manage and monitor all customer orders.</p>
        </div>
      </div>

      <div className="admin-orders-content">
        <div className="admin-orders-toolbar">
          <div className="admin-orders-table-header">
            <div>
              <h2>All Orders</h2>
              <p>
                {pagination
                  ? `${pagination.totalItems} orders found`
                  : "Manage customer orders"}
              </p>
            </div>
          </div>

          <div className="admin-orders-filters">
            <input
              type="search"
              className="admin-orders-search"
              placeholder="Search order ID, customer, phone..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />

            <select
              className="admin-orders-status-filter"
              value={statusFilter}
              onChange={handleStatusChange}
            >
              <option value="">All Statuses</option>
              {Object.entries(ORDER_STATUS_CONFIG).map(([value, config]) => (
                <option key={value} value={value}>
                  {config.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="admin-orders-state" role="status">
            <div className="admin-orders-spinner" />
            <p>Loading orders...</p>
          </div>
        ) : error ? (
          <div className="admin-orders-state admin-orders-error" role="alert">
            <h3>Unable to load orders</h3>
            <p>{error}</p>

            <button
              type="button"
              className="admin-orders-state-button"
              onClick={handleRetry}
            >
              Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="admin-orders-state">
            <h3>
              {search || statusFilter ? "No matching orders" : "No orders yet"}
            </h3>

            <p>
              {search || statusFilter
                ? "No orders match your current search or filter. Try adjusting your filters."
                : "There are currently no orders available."}
            </p>

            {(search || statusFilter) && (
              <button
                type="button"
                className="admin-orders-state-button"
                onClick={handleClearFilters}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="admin-orders-desktop-view">
              <div className="admin-orders-table-wrapper">
                <table className="admin-orders-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Restaurant</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Order Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {orders.map((order) => {
                      const status =
                        ORDER_STATUS_CONFIG[order.status] ||
                        ORDER_STATUS_CONFIG.PENDING;

                      const totalItems = (order.items || []).reduce(
                        (total, item) => total + item.quantity,
                        0,
                      );

                      return (
                        <tr key={order.id}>
                          <td>
                            <span className="admin-order-id">
                              #{order.id.slice(0, 8)}
                            </span>
                          </td>

                          <td>
                            <div className="admin-order-customer">
                              <strong>{order.customerName}</strong>
                              <span>{order.customerPhone}</span>
                            </div>
                          </td>

                          <td>{order.restaurant?.name || "-"}</td>
                          <td>{totalItems} items</td>

                          <td className="admin-order-total">
                            {formatCurrency(order.total)}
                          </td>

                          <td>
                            <span
                              className={`admin-order-status ${status.className}`}
                            >
                              {status.label}
                            </span>
                          </td>

                          <td>{formatDate(order.createdAt)}</td>

                          <td>
                            <button
                              type="button"
                              className="admin-order-detail-button"
                              onClick={() => handleViewDetails(order.id)}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Card List */}
            <div className="admin-orders-mobile-view">
              {orders.map((order) => {
                const status =
                  ORDER_STATUS_CONFIG[order.status] ||
                  ORDER_STATUS_CONFIG.PENDING;

                const totalItems = (order.items || []).reduce(
                  (total, item) => total + item.quantity,
                  0,
                );

                return (
                  <article className="admin-order-card" key={order.id}>
                    <div className="admin-order-card-header">
                      <div className="admin-order-card-id">
                        <span>Order ID</span>
                        <strong>#{order.id.slice(0, 8)}</strong>
                      </div>

                      <span
                        className={`admin-order-status ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <div className="admin-order-card-customer">
                      <strong>{order.customerName}</strong>
                      <span>{order.customerPhone}</span>
                    </div>

                    <div className="admin-order-card-details">
                      <div className="admin-order-card-row">
                        <span>Restaurant</span>
                        <strong>{order.restaurant?.name || "-"}</strong>
                      </div>

                      <div className="admin-order-card-row">
                        <span>Items</span>
                        <strong>{totalItems} items</strong>
                      </div>

                      <div className="admin-order-card-row">
                        <span>Order Date</span>
                        <strong>{formatDate(order.createdAt)}</strong>
                      </div>
                    </div>

                    <div className="admin-order-card-footer">
                      <div>
                        <span>Total Payment</span>
                        <strong>{formatCurrency(order.total)}</strong>
                      </div>

                      <button
                        type="button"
                        className="admin-order-detail-button"
                        onClick={() => handleViewDetails(order.id)}
                      >
                        View Details
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

        <div className="admin-orders-results-info">
          {pagination && (
            <div className="admin-orders-pagination">
              <div className="admin-orders-pagination-info">
                <span>
                  Showing{" "}
                  {pagination.totalItems === 0 ? 0 : (page - 1) * limit + 1}
                  {" - "}
                  {Math.min(page * limit, pagination.totalItems)}
                  {" of "}
                  {pagination.totalItems} orders
                </span>

                <div className="admin-orders-page-size">
                  <label htmlFor="order-page-size">Rows per page:</label>

                  <select
                    id="order-page-size"
                    value={limit}
                    onChange={handleLimitChange}
                  >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                  </select>
                </div>
              </div>

              <div className="admin-orders-pagination-controls">
                <button
                  type="button"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1 || loading}
                >
                  Previous
                </button>

                {getPageNumbers().map((pageNumber) => (
                  <button
                    type="button"
                    key={pageNumber}
                    className={pageNumber === page ? "active" : ""}
                    onClick={() => handlePageChange(pageNumber)}
                    disabled={loading}
                  >
                    {pageNumber}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={
                    !pagination || page >= pagination.totalPages || loading
                  }
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
