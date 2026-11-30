import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import ChartCard from "../common/ChartCard";
import { monthLabel, useApi } from "../../api";

const UsersOverviewChart = () => {
  const { data, loading, error } = useApi("/admin/series");
  const users = (data?.users_per_month ?? []).map((m) => ({ name: monthLabel(m.month), users: m.total, new: m.new }));
  return (
    <ChartCard title="Users growth overview" loading={loading} error={error}>
      <div className="h-80">
        <ResponsiveContainer width={"100%"} height={"100%"}>
          <LineChart data={users}>
            <CartesianGrid strokeDasharray="3 3" stroke="#9CA3AF" />
            <XAxis dataKey={"name"} stroke="#000" />
            <YAxis stroke="#000" allowDecimals={false} />
            <Tooltip
              contentStyle={{ backgroundColor: "rgba(255, 255, 255, 0.9)", borderColor: "#C1DCDC" }}
              itemStyle={{ color: "#000" }}
            />
            <Line type="monotone" dataKey="users" name="Total users" stroke="#6366F1" strokeWidth={3}
              dot={{ fill: "#6366F1", strokeWidth: 2, r: 5 }} activeDot={{ r: 8, strokeWidth: 2 }} />
            <Line type="monotone" dataKey="new" name="New that month" stroke="#10B981" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
};
export default UsersOverviewChart;
