import PieCard from "../common/PieCard";
import { useApi } from "../../api";

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#0088FE", "#EC4899"];

const UserDemographicsChart = () => {
	const { data, loading, error } = useApi("/admin/series");
	return (
		<PieCard
			title='Customers by city'
			data={data?.users_by_city ?? []}
			colors={COLORS}
			loading={loading}
			error={error}
			delay={0.5}
			className='lg:col-span-2'
		/>
	);
};
export default UserDemographicsChart;
