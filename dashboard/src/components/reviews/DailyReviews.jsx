import { useMemo, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Select, DatePicker } from "antd";
import { parse, format, isWithinInterval } from "date-fns";
import ChartCard from "../common/ChartCard";
import { useApi } from "../../api";

const aggregate = (data, pattern, label) => {
  const out = new Map();
  for (const entry of data) {
    const key = format(parse(entry.date, "yyyy-MM-dd", new Date()), pattern);
    out.set(key, (out.get(key) ?? 0) + entry.reviews);
  }
  return [...out.entries()].map(([key, reviews]) => ({ date: label(key), reviews }));
};

const DailyReviews = () => {
  const { data, loading, error } = useApi("/admin/series");
  const [selectedGranularity, setSelectedGranularity] = useState("month");
  const [selectedDateRange, setSelectedDateRange] = useState(null);

  const filteredData = useMemo(() => {
    const perDay = data?.reviews_per_day ?? [];
    const inRange = selectedDateRange
      ? perDay.filter((entry) =>
          isWithinInterval(parse(entry.date, "yyyy-MM-dd", new Date()), {
            // antd returns dayjs objects; date-fns needs Dates.
            start: selectedDateRange[0].startOf("day").toDate(),
            end: selectedDateRange[1].endOf("day").toDate(),
          })
        )
      : perDay;
    if (selectedGranularity === "day") return inRange;
    if (selectedGranularity === "month")
      return aggregate(inRange, "yyyy-MM", (m) => format(parse(m, "yyyy-MM", new Date()), "MMM yyyy"));
    return aggregate(inRange, "yyyy", (y) => y);
  }, [data, selectedGranularity, selectedDateRange]);

  return (
    <ChartCard title="Reviews over time" loading={loading} error={error}>
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <Select
          value={selectedGranularity}
          onChange={setSelectedGranularity}
          className="w-full"
          options={[
            { label: "By Day", value: "day" },
            { label: "By Month", value: "month" },
            { label: "By Year", value: "year" },
          ]}
        />
        <DatePicker.RangePicker
          value={selectedDateRange}
          onChange={(dates) => setSelectedDateRange(dates && dates[0] && dates[1] ? dates : null)}
          className="w-full"
          format="YYYY-MM-DD"
        />
      </div>

      <div style={{ width: "100%", height: 300 }}>
        {filteredData.length > 0 ? (
          <ResponsiveContainer>
            <LineChart data={filteredData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" stroke="#4B5563" />
              <YAxis stroke="#4B5563" allowDecimals={false} />
              <Tooltip contentStyle={{ backgroundColor: "#878c91", borderColor: "#4B5563" }} itemStyle={{ color: "#E5E7EB" }} />
              <Legend />
              <Line type="monotone" dataKey="reviews" name="Reviews" stroke="#8B5CF6" strokeWidth={2} dot={selectedGranularity !== "day"} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center text-gray-500 text-xl font-semibold py-20">No reviews in this period</div>
        )}
      </div>
    </ChartCard>
  );
};

export default DailyReviews;
