
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import "../../styles/admin/admin-order-status-chart.css";

const STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    color: "#f59e0b",
  },
  CONFIRMED: {
    label: "Confirmed",
    color: "#3b82f6",
  },
  PREPARING: {
    label: "Preparing",
    color: "#8b5cf6",
  },
  DELIVERING: {
    label: "Delivering",
    color: "#06b6d4",
  },
  COMPLETED: {
    label: "Completed",
    color: "#10b981",
  },
  CANCELLED: {
    label: "Cancelled",
    color: "#ef4444",
  },
};

const formatNumber = (value) => {
  return new Intl.NumberFormat("id-ID").format(value || 0);
};

const CustomTooltip = ({ active, payload, total }) => {
  if (!active || !payload?.length) return null;

  const item = payload[0].payload;
  const percentage =
    total > 0 ? ((item.count / total) * 100).toFixed(1) : 0;

  return (
    <div className="admin-status-tooltip">
      <div className="admin-status-tooltip__title">
        <span
          className="admin-status-tooltip__dot"
          style={{ backgroundColor: item.color }}
        />
        {item.label}
      </div>

      <strong>{formatNumber(item.count)} orders</strong>
      <p>{percentage}% of total orders</p>
    </div>
  );
};

export default function AdminOrderStatusChart({ data = [] }) {
  const chartData = Object.entries(STATUS_CONFIG).map(
    ([status, config]) => {
      const matchedStatus = data.find(
        (item) => item.status === status
      );

      return {
        status,
        label: config.label,
        color: config.color,
        count: Number(matchedStatus?.count) || 0,
      };
    }
  );

  const totalOrders = chartData.reduce(
    (total, item) => total + item.count,
    0
  );

  return (
    <section className="admin-chart-card admin-status-card">
      <div className="admin-chart-header">
        <div>
          <h3>Order Status Distribution</h3>
          <p>Overview of all order statuses</p>
        </div>
      </div>

      {totalOrders === 0 ? (
        <div className="admin-status-empty">
          <p>No order data available.</p>
        </div>
      ) : (
        <div className="admin-status-content">
          <div className="admin-status-chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData.filter((item) => item.count > 0)}
                  dataKey="count"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius="58%"
                  outerRadius="82%"
                  paddingAngle={2}
                  stroke="none"
                >
                  {chartData
                    .filter((item) => item.count > 0)
                    .map((item) => (
                      <Cell
                        key={item.status}
                        fill={item.color}
                      />
                    ))}
                </Pie>

                <Tooltip
                  content={(props) => (
                    <CustomTooltip
                      {...props}
                      total={totalOrders}
                    />
                  )}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="admin-status-center">
              <strong>{formatNumber(totalOrders)}</strong>
              <span>Total Orders</span>
            </div>
          </div>

          <div className="admin-status-legend">
            {chartData.map((item) => {
              const percentage =
                totalOrders > 0
                  ? ((item.count / totalOrders) * 100).toFixed(1)
                  : "0.0";

              return (
                <div
                  key={item.status}
                  className="admin-status-legend-item"
                >
                  <div className="admin-status-legend-info">
                    <span
                      className="admin-status-legend-dot"
                      style={{ backgroundColor: item.color }}
                    />

                    <span className="admin-status-legend-label">
                      {item.label}
                    </span>
                  </div>

                  <div className="admin-status-legend-value">
                    <strong>{formatNumber(item.count)}</strong>
                    <span>{percentage}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
