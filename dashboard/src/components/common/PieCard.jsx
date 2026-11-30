import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import ChartCard from "./ChartCard";

const COLORS = ["#6366F1", "#8B5CF6", "#EC4899", "#10B981", "#F59E0B", "#3B82F6", "#EF4444", "#14B8A6"];

/** Pie chart card used by the category, company-status and city charts. */
const PieCard = ({ title, data, loading, error, colors = COLORS, delay = 0.3, className = "" }) => (
	<ChartCard title={title} loading={loading} error={error} delay={delay} className={className}>
		<div className='h-80'>
			<ResponsiveContainer width={"100%"} height={"100%"}>
				<PieChart>
					<Pie
						data={data}
						cx={"50%"}
						cy={"50%"}
						labelLine={false}
						outerRadius={90}
						dataKey='value'
						label={({ percent }) => (percent > 0.04 ? `${(percent * 100).toFixed(0)}%` : "")}
					>
						{data.map((entry, index) => (
							<Cell key={`cell-${entry.name}`} fill={colors[index % colors.length]} />
						))}
					</Pie>
					<Tooltip
						contentStyle={{ backgroundColor: "rgba(255, 255, 255, 0.9)", borderColor: "#C1DCDC" }}
						itemStyle={{ color: "#000" }}
					/>
					<Legend />
				</PieChart>
			</ResponsiveContainer>
		</div>
	</ChartCard>
);

export default PieCard;
