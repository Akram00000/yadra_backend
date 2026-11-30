import { BarChart2, Star, Users, Zap } from "lucide-react";
import { motion } from "framer-motion";

import Header from "../components/common/Header";
import StatCard from "../components/common/StatCard";
import CategoryDistributionChart from "../components/overview/CategoryDistributionChart";
import UsersOverviewChart from "../components/overview/UsersOverviewChart";
import Visitors from "../components/overview/Visitors";
import { fmt, useApi } from "../api";

const OverviewPage = () => {
	const { data: stats } = useApi("/admin/stats");
	const growth = stats ? `${stats.user_growth_rate > 0 ? "+" : ""}${stats.user_growth_rate}%` : "–";
	return (
		<div className='flex-1 overflow-auto relative z-10 bg-white'>
			<Header title='Overview' />

			<main className='max-w-7xl mx-auto py-6 px-4 lg:px-8'>
				{/* STATS */}
				<motion.div
					className='grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8'
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 1 }}
				>
					<StatCard name='Total companies' icon={Zap} value={fmt(stats?.companies)} color='#6366F1' />
					<StatCard name='New users (30 days)' icon={Users} value={fmt(stats?.new_users_30d)} color='#8B5CF6' />
					<StatCard name='Total users' icon={Users} value={fmt(stats?.users)} color='#EC4899' />
					<StatCard name='User growth rate' icon={BarChart2} value={growth} color='#10B981' />
				</motion.div>
				<motion.div
					className='grid grid-cols-1 gap-5 sm:grid-cols-3 mb-8'
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 1, delay: 0.1 }}
				>
					<StatCard name='Reviews' icon={BarChart2} value={fmt(stats?.reviews)} color='#F59E0B' />
					<StatCard name='Average rating' icon={Star} value={stats?.average_rating ?? "–"} color='#F59E0B' />
					<StatCard name='Active users (30 days)' icon={Users} value={fmt(stats?.active_users_30d)} color='#3B82F6' />
				</motion.div>

				{/* CHARTS */}
				<div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
					<UsersOverviewChart />
					<CategoryDistributionChart />
					<Visitors />
				</div>
			</main>
		</div>
	);
};
export default OverviewPage;
