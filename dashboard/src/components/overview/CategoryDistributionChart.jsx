import PieCard from "../common/PieCard";
import { useApi } from "../../api";

const CategoryDistributionChart = () => {
	const { data, loading, error } = useApi("/admin/series");
	return (
		<PieCard title='Companies by category' data={data?.category_distribution ?? []} loading={loading} error={error} />
	);
};
export default CategoryDistributionChart;
