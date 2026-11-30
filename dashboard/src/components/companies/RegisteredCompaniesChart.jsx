import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { DatePicker } from "antd";
import { useState } from "react";
import ChartCard from "../common/ChartCard";
import { monthLabel, useApi } from "../../api";

const { RangePicker } = DatePicker;

/** Number of companies on the platform at the end of each month (last 24 months). */
const RegisteredCompaniesChart = () => {
	const { data, loading, error } = useApi("/admin/series");
	const [range, setRange] = useState(null);
	const all = data?.companies_per_month ?? [];
	const inRange = (m) => {
		const d = new Date(`${m.month}-01T00:00:00`);
		return d >= range[0].startOf("month").toDate() && d <= range[1].endOf("month").toDate();
	};
	const filtered = range ? all.filter(inRange) : all;
	const chart = filtered.map((m) => ({ date: monthLabel(m.month), companies: m.total, joined: m.new }));

	return (
		<ChartCard
			title='Number of companies'
			delay={0.3}
			loading={loading}
			error={error}
			actions={<RangePicker picker='month' onChange={(dates) => setRange(dates)} className='rounded-lg' />}
		>
			<div style={{ width: "100%", height: 300 }}>
				<ResponsiveContainer>
					<LineChart data={chart}>
						<CartesianGrid strokeDasharray='3 3' stroke='#374151' />
						<XAxis dataKey='date' stroke='#4B5563' />
						<YAxis stroke='#4B5563' allowDecimals={false} />
						<Tooltip
							contentStyle={{ backgroundColor: "rgba(31, 41, 55, 0.8)", borderColor: "#4B5563" }}
							itemStyle={{ color: "#E5E7EB" }}
							labelStyle={{ color: "#E5E7EB" }}
						/>
						<Legend />
						<Line type='monotone' dataKey='companies' name='Companies' stroke='#8B5CF6' strokeWidth={2} />
						<Line type='monotone' dataKey='joined' name='Joined that month' stroke='#10B981' strokeWidth={2} />
					</LineChart>
				</ResponsiveContainer>
			</div>
		</ChartCard>
	);
};

export default RegisteredCompaniesChart;
