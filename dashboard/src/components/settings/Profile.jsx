import { useState } from "react";
import { User } from "lucide-react";
import SettingSection from "./SettingSection";
import { api, invalidate, useApi } from "../../api";

const Initials = ({ name }) => (
	<div className='rounded-full w-20 h-20 mr-4 grid place-items-center bg-gray-900 text-2xl font-semibold text-white'>
		{name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("")}
	</div>
);

const Profile = () => {
	const { data } = useApi("/auth/me");
	const user = data?.user;
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [form, setForm] = useState({ name: "", avatar: "", city: "" });
	const [error, setError] = useState("");

	const handleEditProfile = () => {
		setForm({ name: user.name, avatar: user.avatar ?? "", city: user.city ?? "" });
		setError("");
		setIsModalOpen(true);
	};

	const handleSaveChanges = async () => {
		try {
			await api("/auth/me", {
				method: "PATCH",
				body: { name: form.name, avatar: form.avatar || null, city: form.city || null },
			});
			setIsModalOpen(false);
			invalidate();
		} catch (e) {
			const details = e.details ? Object.values(e.details).flat().join(" ") : "";
			setError(`${e.message}${details ? `: ${details}` : ""}`);
		}
	};

	if (!user) return <SettingSection icon={User} title={"Profile"}>Loading…</SettingSection>;

	return (
		<SettingSection icon={User} title={"Profile"}>
			<div className='flex flex-col sm:flex-row items-center mb-6'>
				{user.avatar ? (
					<img src={user.avatar} alt='Profile' className='rounded-full w-20 h-20 object-cover mr-4' />
				) : (
					<Initials name={user.name} />
				)}
				<div>
					<h3 className='text-lg font-semibold text-gray-900'>{user.name}</h3>
					<p className='text-gray-800'>{user.email}</p>
					<p className='text-sm text-gray-500'>Administrator{user.city ? ` · ${user.city}` : ""}</p>
				</div>
			</div>

			<button
				className='bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded transition duration-200 w-full sm:w-auto'
				onClick={handleEditProfile}
			>
				Edit Profile
			</button>

			{/* Modal for editing profile */}
			{isModalOpen && (
				<div className='fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4'>
					<div className='bg-white p-6 rounded-lg shadow-lg w-full max-w-sm'>
						<h2 className='text-2xl font-semibold mb-4'>Edit Profile</h2>
						{[
							["name", "Full Name", "text"],
							["avatar", "Profile image URL", "url"],
							["city", "City", "text"],
						].map(([key, label, type]) => (
							<div key={key} className='mb-4'>
								<label htmlFor={key} className='block text-gray-700'>{label}</label>
								<input
									type={type}
									id={key}
									className='w-full p-2 border border-gray-300 rounded'
									value={form[key]}
									onChange={(e) => setForm({ ...form, [key]: e.target.value })}
								/>
							</div>
						))}
						<p className='mb-4 text-xs text-gray-500'>The email address identifies the account and cannot be changed here.</p>
						{error && <p className='mb-4 text-sm text-red-600'>{error}</p>}
						<div className='flex justify-between'>
							<button className='bg-gray-500 text-white font-bold py-2 px-4 rounded hover:bg-gray-600' onClick={() => setIsModalOpen(false)}>
								Cancel
							</button>
							<button className='bg-indigo-600 text-white font-bold py-2 px-4 rounded hover:bg-indigo-700' onClick={handleSaveChanges}>
								Save Changes
							</button>
						</div>
					</div>
				</div>
			)}
		</SettingSection>
	);
};

export default Profile;
