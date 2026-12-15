
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import "../../styles/admin/admin-revenue-chart.css";
import { formatCompactCurrency } from "../../utils/formatCompactCurrency";

const formatDate = (dateString) => {
  // Gunakan local date agar tidak bergeser karena konversi UTC.
  const date = new Date(`${dateString}T00:00:00`);

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
  }).format(date);
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value || 0);
};

export default function AdminRevenueChart({ data = [] }) {
  const chartData = data.map((item) => ({
    ...item,
    orders: Number(item.orders) || 0,
    revenue: Number(item.revenue) || 0,
  }));

  return (
    <section className="admin-chart-card">
      <div className="admin-chart-header">
        <div>
          <h3>Revenue & Orders Trend</h3>
          <p>Daily performance over the last 7 days</p>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="admin-chart-empty">
          No trend data available.
        </div>
      ) : (
        <div className="admin-chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{
                top: 15,
                right: 15,
                bottom: 5,
                left: 5,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e5e7eb"
              />

              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                tick={{ fontSize: 12, fill: "#737373" }}
                axisLine={false}
                tickLine={false}
                dy={10}
              />

              {/* Orders: left axis */}
              <YAxis
                yAxisId="orders"
                orientation="left"
                allowDecimals={false}
                tick={{ fontSize: 12, fill: "#737373" }}
                axisLine={false}
                tickLine={false}
                width={40}
              />

              {/* Revenue: right axis */}
              <YAxis
                yAxisId="revenue"
                orientation="right"
                tickFormatter={formatCompactCurrency}
                tick={{ fontSize: 11, fill: "#737373" }}
                axisLine={false}
                tickLine={false}
                width={75}
              />

              <Tooltip
                labelFormatter={(label) => formatDate(label)}
                formatter={(value, name) => {
                  if (name === "Revenue") {
                    return [formatCurrency(value), name];
                  }

                  return [
                    `${formatNumber(value)} orders`,
                    name,
                  ];
                }}
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid #e5e7eb",
                  fontSize: "13px",
                }}
              />

              <Legend
                verticalAlign="top"
                align="right"
                iconType="circle"
                wrapperStyle={{
                  fontSize: "12px",
                  paddingBottom: "20px",
                }}
              />

              <Line
                yAxisId="orders"
                type="monotone"
                dataKey="orders"
                name="Orders"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ r: 4, fill: "#3b82f6" }}
                activeDot={{ r: 6 }}
              />

              <Line
                yAxisId="revenue"
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ r: 4, fill: "#10b981" }}
                activeDot={{ r: 6 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

function formatNumber(value) {
  return new Intl.NumberFormat("id-ID").format(value || 0);
}
