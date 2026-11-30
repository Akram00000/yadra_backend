import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { api, tokenStore } from "../../api";

const DangerZone = () => {
	const navigate = useNavigate();
	const deleteAccount = async () => {
		if (!confirm("Delete your administrator account? You will be signed out and will not be able to sign in again.")) return;
		try {
			await api("/auth/me", { method: "DELETE" });
			tokenStore.set(null);
			navigate("/login");
		} catch (e) {
			alert(e.message);
		}
	};
	return (
		<motion.div
			className='bg-red-100 backdrop-filter backdrop-blur-lg shadow-lg rounded-xl p-6 border border-red-300 mb-8'
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.5, delay: 0.2 }}
		>
			<div className='flex items-center mb-4'>
				<Trash2 className='text-red-500 mr-3' size={24} />
				<h2 className='text-xl font-semibold text-gray-900'>Danger Zone</h2>
			</div>
			<p className='text-gray-800 mb-4'>Delete your account. Your reviews and replies stay visible as anonymous history.</p>
			<button onClick={deleteAccount} className='bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition duration-200'>
				Delete Account
			</button>
		</motion.div>
	);
};
export default DangerZone;
