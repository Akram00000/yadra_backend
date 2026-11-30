import { motion } from "framer-motion";

/** Card shell shared by the charts, with loading and error states. */
const ChartCard = ({ title, delay = 0.2, loading, error, actions, className = "", children }) => (
	<motion.div
		className={`bg-[#C1DCDC] bg-opacity-50 backdrop-blur-md shadow-lg rounded-xl p-6 border border-gray-300 ${className}`}
		initial={{ opacity: 0, y: 20 }}
		animate={{ opacity: 1, y: 0 }}
		transition={{ delay }}
	>
		<div className='flex flex-wrap items-center justify-between gap-3 mb-4'>
			<h2 className='text-lg font-medium text-gray-900'>{title}</h2>
			{actions}
		</div>
		{error ? (
			<div className='flex h-64 items-center justify-center text-sm text-red-600'>{error.message}</div>
		) : loading ? (
			<div className='h-64 animate-pulse rounded-lg bg-white/40' />
		) : (
			children
		)}
	</motion.div>
);

export default ChartCard;
