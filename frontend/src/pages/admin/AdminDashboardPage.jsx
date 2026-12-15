
import { useEffect, useState } from "react";

import { getDashboardStats } from "../../services/adminService";
import AdminStatCard from "../../components/admin/AdminStatCard";
import AdminRevenueChart from "../../components/admin/AdminStatRevenue";
import AdminOrderStatusChart from "../../components/admin/AdminOrderStatusChart";

import "../../styles/admin/admin-dashboard.css";

const formatNumber = (value) => {
  return new Intl.NumberFormat("id-ID").format(value || 0);
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value || 0);
};

export default function AdminDashboardPage() {
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardStats = async () => {
      try {
        setIsLoading(true);
        setError("");

        const data = await getDashboardStats();

        if (isMounted) {
          setDashboardData(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Failed to load dashboard data."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchDashboardStats();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  const handleRetry = () => {
    setRetryCount((prev) => prev + 1);
  };

  if (isLoading) {
    return (
      <div className="admin-dashboard">
        <div className="admin-dashboard-heading">
          <div>
            <h2>Dashboard Overview</h2>
            <p>Loading your platform performance...</p>
          </div>
        </div>

        <div
          className="admin-dashboard-stats"
          aria-label="Loading dashboard statistics"
        >
          {Array.from({ length: 5 }).map((_, index) => (
            <div className="admin-dashboard-skeleton-card" key={index}>
              <div className="admin-skeleton admin-skeleton-title" />
              <div className="admin-skeleton admin-skeleton-value" />
              <div className="admin-skeleton admin-skeleton-description" />
            </div>
          ))}
        </div>

        <div className="admin-dashboard-skeleton-chart">
          <div className="admin-skeleton admin-skeleton-chart-title" />
          <div className="admin-skeleton admin-skeleton-chart-content" />
        </div>

        <div className="admin-dashboard-skeleton-chart">
          <div className="admin-skeleton admin-skeleton-chart-title" />
          <div className="admin-skeleton admin-skeleton-chart-content" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard-state admin-dashboard-state--error" role="alert">
        <div className="admin-dashboard-state__icon" aria-hidden="true">
          !
        </div>

        <h2>Unable to Load Dashboard</h2>
        <p>{error}</p>

        <button
          type="button"
          className="admin-dashboard-retry-button"
          onClick={handleRetry}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!dashboardData?.stats) {
    return (
      <div className="admin-dashboard-state admin-dashboard-state--empty">
        <div className="admin-dashboard-state__icon" aria-hidden="true">
          <span>📊</span>
        </div>

        <h2>No Dashboard Data</h2>
        <p>
          Dashboard statistics are not available yet. Data will appear here
          when your platform has information to display.
        </p>

        <button
          type="button"
          className="admin-dashboard-retry-button"
          onClick={handleRetry}
        >
          Refresh Dashboard
        </button>
      </div>
    );
  }

  const { stats } = dashboardData;

  const statCards = [
    {
      title: "Total Orders",
      value: formatNumber(stats.totalOrders),
      description: "All orders",
      icon: "🛍️",
      variant: "blue",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(stats.totalRevenue),
      description: "From completed orders",
      icon: "💰",
      variant: "green",
    },
    {
      title: "Pending Orders",
      value: formatNumber(stats.pendingOrders),
      description: "Awaiting confirmation",
      icon: "⏳",
      variant: "orange",
    },
    {
      title: "Active Restaurants",
      value: formatNumber(stats.activeRestaurants),
      description: "Currently active",
      icon: "🏪",
      variant: "purple",
    },
    {
      title: "Total Customers",
      value: formatNumber(stats.totalCustomers),
      description: "Active customer accounts",
      icon: "👥",
      variant: "default",
    },
  ];

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard-heading">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Monitor your FoodOrder platform performance.</p>
        </div>
      </div>

      <section
        className="admin-dashboard-stats"
        aria-label="Dashboard statistics"
      >
        {statCards.map((card) => (
          <AdminStatCard key={card.title} {...card} />
        ))}
      </section>

      <AdminRevenueChart data={dashboardData.orderTrend || []} />

      <AdminOrderStatusChart
        data={dashboardData.orderStatusDistribution || []}
      />
    </div>
  );
}
