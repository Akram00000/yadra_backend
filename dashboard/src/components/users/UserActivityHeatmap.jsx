import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartCard from "../common/ChartCard";
import { useApi } from "../../api";

const SLOTS = [
	["0-4", "#6366F1"],
	["4-8", "#8B5CF6"],
	["8-12", "#EC4899"],
	["12-16", "#10B981"],
	["16-20", "#F59E0B"],
	["20-24", "#3B82F6"],
];

/** Reviews written and company pages visited, by weekday and 4-hour slot (UTC). */
const UserActivityHeatmap = () => {
	const { data, loading, error } = useApi("/admin/series");
	return (
		<ChartCard title='User activity by day and time' delay={0.4} loading={loading} error={error}>
			<div style={{ width: "100%", height: 300 }}>
				<ResponsiveContainer>
					<BarChart data={data?.activity_heatmap ?? []}>
						<CartesianGrid strokeDasharray='3 3' stroke='#374151' />
						<XAxis dataKey='name' stroke='#4B5563' />
						<YAxis stroke='#4B5563' allowDecimals={false} />
						<Tooltip
							contentStyle={{ backgroundColor: "rgba(31, 41, 55, 0.8)", borderColor: "#4B5563" }}
							itemStyle={{ color: "#E5E7EB" }}
							labelStyle={{ color: "#E5E7EB" }}
						/>
						<Legend />
						{SLOTS.map(([key, color]) => (
							<Bar key={key} dataKey={key} name={`${key}h`} stackId='a' fill={color} />
						))}
					</BarChart>
				</ResponsiveContainer>
			</div>
		</ChartCard>
	);
};
export default UserActivityHeatmap;
