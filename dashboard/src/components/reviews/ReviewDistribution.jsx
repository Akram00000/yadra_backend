import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import ChartCard from "../common/ChartCard";
import { useApi } from "../../api";

// Helper function to format large numbers
const formatNumber = (num) => {
  if (num >= 1e6) return (num / 1e6).toFixed(1) + "M";
  if (num >= 1e3) return (num / 1e3).toFixed(1) + "K";
  return num;
};

const ReviewDistribution = () => {
  const { data, loading, error } = useApi("/admin/series");
  const top = (data?.reviews_per_company ?? []).slice(0, 8);
  return (
    <ChartCard title="Number of reviews per company" delay={0.3} loading={loading} error={error}>
      <div style={{ width: "100%", height: 300 }}>
        <ResponsiveContainer>
          <BarChart data={top} layout="vertical" margin={{ left: 40 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" tickFormatter={formatNumber} allowDecimals={false} />
            <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{ backgroundColor: "rgba(31, 41, 55, 0.8)", borderColor: "#4B5563" }}
              itemStyle={{ color: "#E5E7EB" }}
              labelStyle={{ color: "#E5E7EB" }}
              formatter={(value) => formatNumber(value)}
            />
            <Legend />
            <Bar dataKey="reviews" name="Reviews" fill="#4ECDC4" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
};

export default ReviewDistribution;
