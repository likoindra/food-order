import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "../styles/pages/orders.css";
import OrderPagination from "../components/order/OrderPagination";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatDate";
import OrderCard from "../components/order/OrderCard";
import { getOrders } from "../services/orderService";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 3,
    totalItems: 0,
    totalPages: 0,
  });

  // console.log(pagination.totalItems, "Check total items");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchOrders() {
      try {
        setLoading(true);
        setError("");

        // const response = await api.get("/orders", {
        //   params: {
        //     page: pagination.page,
        //     limit: pagination.limit,
        //   },
        //   signal: controller.signal,
        // });

        const response = await getOrders({
          page: pagination.page,
          limit: pagination.limit,
          signal: controller.signal,
        });

        if (!response.success) {
          throw new Error("Failed to retrieve orders.");
        }

        setOrders(response.data);
        setPagination((previous) => ({
          ...previous,
          ...response.pagination,
        }));
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          return;
        }

        if (!err.response) {
          setError(
            "Unable to connect to the server. Please check your internet connection.",
          );
        } else if (err.response.status >= 500) {
          setError(
            "Something went wrong on our server. Please try again later.",
          );
        } else if (err.response.status === 401) {
          setError("Your session may have expired. Please sign in again.");
        } else {
          setError(
            err.response.data?.message ||
              "Unable to load orders. Please try again.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchOrders();

    return () => controller.abort();
  }, [pagination.page, pagination.limit, retryCount]);

  // const handlePrevious = () => {
  //   setPagination((previous) => ({
  //     ...previous,
  //     page: previous.page - 1,
  //   }))
  // };

  // const handleNext = () => {
  //   setPagination((previous) => ({
  //     ...previous,
  //     page: previous.page + 1
  //   }))
  // }

  const handlePageChange = (nextPage) => {
    setPagination((previous) => ({
      ...previous,
      page: nextPage,
    }));
  };

  const handleLimitChange = (nextLimit) => {
    setPagination((previous) => ({
      ...previous,
      page: 1,
      limit: nextLimit,
    }));
  };

  return (
    <main className="page-container orders-page">
      {/* <div className="orders-header">
        <div>
          <span className="eyebrow">ORDER MANAGEMENT</span>
          <h1>My Orders</h1>
          <p>Track and manage your food orders.</p>
        </div>

        <Link to="/" className="btn btn-primary">
          Browse Restaurants
        </Link>
      </div> */}

      {loading && (
        <div className="orders-state">
          <p>Loading orders...</p>
        </div>
      )}

      {/* {!loading && error && (
        <div className="orders-state error-message">
          <p>{error}</p>
          <button
            className="btn btn-primary"
            onClick={() =>
              setPagination((prev) => ({
                ...prev,
                page: 1,
              }))
            }
          >
            Back to first page
          </button>
        </div>
      )} */}

      {!loading && error && (
        <div className="orders-state error-message">
          <p>{error}</p>

          <button
            className="btn btn-primary"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="orders-empty">
          <h2>No orders yet</h2>
          <p>You haven't placed any orders. Start exploring our restaurants!</p>
          <Link to="/" className="btn btn-primary">
            Explore Restaurants
          </Link>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <>
          <div className="orders-summary">
            <span>
              Total Orders: <strong>{pagination.totalItems}</strong>
            </span>
          </div>

          <div className="orders-list">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>

          <div className="orders-pagination">
            <OrderPagination
              page={pagination.page}
              limit={pagination.limit}
              totalItems={pagination.totalItems}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
              onLimitChange={handleLimitChange}
            />
            {/* <button
              className="btn btn-outline"
              disabled={pagination.page <= 1}
              onClick={handlePrevious}
            >
              Previous
            </button>

            <span>
              Page {pagination.page} of{" "}
              {pagination.totalPages}
            </span>

            <button
              className="btn btn-outline"
              disabled={
                pagination.page >= pagination.totalPages
              }
              onClick={handleNext}
            >
              Next
            </button> */}
          </div>
        </>
      )}
    </main>
  );
}
