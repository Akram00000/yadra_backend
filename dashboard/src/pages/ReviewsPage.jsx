import { FlagOff, Undo2, ArrowUpNarrowWide, ChartNoAxesCombined } from "lucide-react";
import { motion } from "framer-motion";

import Header from "../components/common/Header";
import StatCard from "../components/common/StatCard";
import DailyReviews from "../components/reviews/DailyReviews";
import ReviewDistribution from "../components/reviews/ReviewDistribution";
import ReviewsTable from "../components/reviews/OrdersTable";
import { fmt, useApi } from "../api";

const ReviewsPage = () => {
	const { data: stats } = useApi("/admin/stats");
	return (
		<div className='flex-1 relative z-10 overflow-auto bg-white'>
			<Header title={"Reviews"} />

			<main className='max-w-7xl mx-auto py-6 px-4 lg:px-8'>
				<motion.div
					className='grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8'
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 1 }}
				>
					<StatCard name='Total Reviews' icon={ChartNoAxesCombined} value={fmt(stats?.reviews)} color='#6366F1' />
					<StatCard
						name='Reviewer Retention'
						icon={Undo2}
						value={stats ? `${stats.reviewer_retention}%` : "–"}
						color='#F59E0B'
					/>
					<StatCard name='Flags to review' icon={FlagOff} value={fmt(stats?.pending_flags)} color='#EF4444' />
					<StatCard name='Average Rating' icon={ArrowUpNarrowWide} value={stats?.average_rating ?? "–"} color='#10B981' />
				</motion.div>

				<ReviewsTable />

				<div className='grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8'>
					<DailyReviews />
					<ReviewDistribution />
				</div>
			</main>
		</div>
	);
};
export default ReviewsPage;
