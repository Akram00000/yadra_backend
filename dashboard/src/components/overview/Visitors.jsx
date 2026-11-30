import { useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import ChartCard from "../common/ChartCard";
import { monthLabel, useApi } from "../../api";

// Format numbers into k/m notation
const formatNumber = (value) => {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}m`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return value;
};

const RANGES = {
  daily: { key: "visits_by_weekday", x: "day", label: "By day of the week" },
  monthly: { key: "visits_by_month", x: "month", label: "Last 12 months" },
  yearly: { key: "visits_by_year", x: "year", label: "By year" },
};

/** Unique visitors of company pages (signed-in users and guests). */
function Visitors() {
  const [timeRange, setTimeRange] = useState("monthly");
  const { data, loading, error } = useApi("/admin/series");
  const range = RANGES[timeRange];
  const chartData = (data?.[range.key] ?? []).map((d) =>
    timeRange === "monthly" ? { ...d, month: monthLabel(d.month) } : d
  );

  return (
    <ChartCard
      title="Company page visitors"
      className="lg:col-span-2 w-full"
      loading={loading}
      error={error}
      actions={
        <select
          className="p-2 border rounded-md text-gray-700 bg-white shadow-sm"
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          aria-label="Time range"
        >
          {Object.entries(RANGES).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
      }
    >
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={range.x} />
            <YAxis tickFormatter={formatNumber} allowDecimals={false} />
            <Tooltip formatter={(value) => formatNumber(value)} labelFormatter={(label) => `${label}`} />
            <Area type="monotone" dataKey="visits" stroke="#8884d8" fill="#8884d8" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

export default Visitors;
