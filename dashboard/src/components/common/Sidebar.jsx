import {
	BarChart2,
	Menu,
	Settings,
	Building2,
	MessageCircleCode,
	Users,
	LogOut,
	ExternalLink,
} from "lucide-react";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api, tokenStore, useApi } from "../../api";

const SIDEBAR_ITEMS = [
	{ name: "Overview", icon: BarChart2, color: "#6366f1", href: "/" },
	{ name: "Companies", icon: Building2, color: "#8B5CF6", href: "/companies", badge: "pending_registrations" },
	{ name: "Users", icon: Users, color: "#EC4899", href: "/users" },
	{ name: "Reviews", icon: MessageCircleCode, color: "#F59E0B", href: "/reviews", badge: "pending_flags" },
	{ name: "Settings", icon: Settings, color: "#454545", href: "/settings" },
];

const Sidebar = () => {
	const [isSidebarOpen, setIsSidebarOpen] = useState(() => window.innerWidth >= 768);
	const navigate = useNavigate();
	const location = useLocation();
	const { data: stats } = useApi("/admin/stats");

	useEffect(() => {
		const onResize = () => window.innerWidth < 768 && setIsSidebarOpen(false);
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
	}, []);

	const handleLogout = async () => {
		try {
			await api("/auth/logout", { method: "POST" });
		} catch {
			/* token already invalid */
		}
		tokenStore.set(null);
		navigate("/login");
	};

	const Label = ({ children, className = "" }) => (
		<AnimatePresence>
			{isSidebarOpen && (
				<motion.span
					className={`ml-4 whitespace-nowrap ${className}`}
					initial={{ opacity: 0, width: 0 }}
					animate={{ opacity: 1, width: "auto" }}
					exit={{ opacity: 0, width: 0 }}
					transition={{ duration: 0.3, ease: "easeInOut" }}
				>
					{children}
				</motion.span>
			)}
		</AnimatePresence>
	);

	return (
		<motion.div
			className={`relative z-10 flex-shrink-0 h-full`}
			animate={{ width: isSidebarOpen ? 256 : 80 }}
			transition={{ duration: 0.3, ease: "easeInOut" }}
		>
			<div className='h-full bg-[#C1DCDC] bg-opacity-50 backdrop-blur-md p-4 flex flex-col border-r border-gray-300'>
				<motion.button
					whileHover={{ scale: 1.1 }}
					whileTap={{ scale: 0.9 }}
					onClick={() => setIsSidebarOpen(!isSidebarOpen)}
					className='p-2 rounded-full hover:bg-white/20 transition-colors max-w-fit'
					aria-label='Toggle sidebar'
				>
					<Menu size={24} />
				</motion.button>

				<nav className='mt-8 flex-grow'>
					{SIDEBAR_ITEMS.map((item) => {
						const active = location.pathname === item.href;
						const count = item.badge && stats ? stats[item.badge] : 0;
						return (
							<Link key={item.href} to={item.href}>
								<motion.div
									className={`relative flex items-center p-4 text-sm font-medium rounded-lg hover:bg-white/20 transition-colors mb-2 ${
										active ? "bg-white/40" : ""
									}`}
									initial={false}
									animate={{ gap: isSidebarOpen ? 16 : 0 }}
									transition={{ duration: 0.3, ease: "easeInOut" }}
								>
									<item.icon size={20} style={{ color: item.color, minWidth: "20px" }} />
									<Label className='text-gray-900'>{item.name}</Label>
									{count > 0 && (
										<span className='absolute right-2 top-2 rounded-full bg-red-500 px-1.5 text-xs font-semibold text-white'>
											{count}
										</span>
									)}
								</motion.div>
							</Link>
						);
					})}
				</nav>

				<a
					href='/'
					className='flex items-center p-4 text-sm font-medium rounded-lg text-gray-800 hover:bg-white/20 transition-colors'
				>
					<ExternalLink size={20} style={{ minWidth: "20px" }} />
					<Label>Public site</Label>
				</a>

				{/* Logout Button */}
				<div>
					<motion.button
						onClick={handleLogout}
						className='flex items-center p-4 text-sm font-medium rounded-lg text-red-500 hover:bg-white/20 transition-colors mt-2 w-full'
						whileHover={{ scale: 1.05 }}
					>
						<LogOut size={20} style={{ minWidth: "20px" }} />
						<Label>Logout</Label>
					</motion.button>
				</div>
			</div>
		</motion.div>
	);
};

export default Sidebar;
