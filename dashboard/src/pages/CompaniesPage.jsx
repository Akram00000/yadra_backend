import { motion } from "framer-motion";

import Header from "../components/common/Header";
import StatCard from "../components/common/StatCard";

import { AlertTriangle, BadgeCheck, Zap, TrendingUp } from "lucide-react";
import RegisteredCompaniesChart from "../components/companies/RegisteredCompaniesChart";
import CompaniesTable from "../components/companies/CompaniesTable";
import ValidationTable from "../components/companies/Validation";
import CompanyDistributionChart from "../components/companies/CompanyDistributionChart";
import { fmt, useApi } from "../api";

const CompaniesPage = () => {
	const { data: stats } = useApi("/admin/stats");
	return (
		<div className='flex-1 overflow-auto relative z-10 bg-white'>
			<Header title='Companies' />

			<main className='max-w-7xl mx-auto py-6 px-4 lg:px-8'>
				{/* STATS */}
				<motion.div
					className='grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8'
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 1 }}
				>
					<StatCard name='Total Companies' icon={Zap} value={fmt(stats?.companies)} color='#6366F1' />
					<StatCard name='Total Branches' icon={TrendingUp} value={fmt(stats?.branches)} color='#10B981' />
					<StatCard name='Verified Companies' icon={BadgeCheck} value={fmt(stats?.verified_companies)} color='#F59E0B' />
					<StatCard name='Inactive Branches (90 days)' icon={AlertTriangle} value={fmt(stats?.inactive_branches)} color='#EF4444' />
				</motion.div>

				<ValidationTable />
				<CompaniesTable />
				{/* CHARTS */}
				<div className='grid grid-col-1 lg:grid-cols-2 gap-8'>
					<RegisteredCompaniesChart />
					<CompanyDistributionChart />
				</div>
			</main>
		</div>
	);
};
export default CompaniesPage;
