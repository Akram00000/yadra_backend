import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import ChartCard from "../common/ChartCard";
import { monthLabel, useApi } from "../../api";

/** New sign-ups per month (the overview page shows the cumulative total). */
const UserGrowthChart = () => {
	const { data, loading, error } = useApi("/admin/series");
	const chart = (data?.users_per_month ?? []).map((m) => ({ month: monthLabel(m.month), users: m.new }));
	return (
		<ChartCard title='New users per month' delay={0.3} loading={loading} error={error}>
			<div className='h-[320px]'>
				<ResponsiveContainer width='100%' height='100%'>
					<BarChart data={chart}>
						<CartesianGrid strokeDasharray='3 3' stroke='#374151' />
						<XAxis dataKey='month' stroke='#4B5563' />
						<YAxis stroke='#4B5563' allowDecimals={false} />
						<Tooltip
							contentStyle={{ backgroundColor: "rgba(31, 41, 55, 0.8)", borderColor: "#4B5563" }}
							itemStyle={{ color: "#E5E7EB" }}
							labelStyle={{ color: "#E5E7EB" }}
						/>
						<Bar dataKey='users' name='New users' fill='#8B5CF6' radius={[4, 4, 0, 0]} />
					</BarChart>
				</ResponsiveContainer>
			</div>
		</ChartCard>
	);
};
export default UserGrowthChart;
