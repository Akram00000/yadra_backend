import PieCard from "../common/PieCard";
import { useApi } from "../../api";

const COLORS = ["#6366F1", "#10B981", "#EF4444"]; // verified / not verified / rejected

const CompanyDistributionChart = () => {
	const { data, loading, error } = useApi("/admin/series");
	return (
		<PieCard title='Company status' data={data?.company_status ?? []} colors={COLORS} loading={loading} error={error} />
	);
};
export default CompanyDistributionChart;
