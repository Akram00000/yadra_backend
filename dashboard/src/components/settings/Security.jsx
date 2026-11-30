import { Lock } from "lucide-react";
import SettingSection from "./SettingSection";
import { useState } from "react";
import { api } from "../../api";

const Security = () => {
	const [open, setOpen] = useState(false);
	const [form, setForm] = useState({ current_password: "", password: "", confirm: "" });
	const [message, setMessage] = useState(null);

	const submit = async (e) => {
		e.preventDefault();
		if (form.password !== form.confirm) {
			setMessage({ error: true, text: "The new passwords do not match." });
			return;
		}
		try {
			await api("/auth/me", { method: "PATCH", body: { current_password: form.current_password, password: form.password } });
			setMessage({ error: false, text: "Password updated." });
			setForm({ current_password: "", password: "", confirm: "" });
			setOpen(false);
		} catch (err) {
			const details = err.details ? Object.values(err.details).flat().join(" ") : "";
			setMessage({ error: true, text: `${err.message}${details ? `: ${details}` : ""}` });
		}
	};

	return (
		<SettingSection icon={Lock} title={"Security"}>
			<p className='text-sm text-gray-700'>Passwords need at least 8 characters including a number.</p>
			{message && <p className={`mt-2 text-sm ${message.error ? "text-red-600" : "text-green-700"}`}>{message.text}</p>}
			{open ? (
				<form onSubmit={submit} className='mt-4 grid gap-3 sm:max-w-sm'>
					{[
						["current_password", "Current password", "current-password"],
						["password", "New password", "new-password"],
						["confirm", "Confirm new password", "new-password"],
					].map(([key, label, ac]) => (
						<input
							key={key}
							type='password'
							placeholder={label}
							aria-label={label}
							autoComplete={ac}
							required
							value={form[key]}
							onChange={(e) => setForm({ ...form, [key]: e.target.value })}
							className='w-full p-2 border border-gray-300 rounded'
						/>
					))}
					<div className='flex gap-2'>
						<button type='submit' className='bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded'>Save</button>
						<button type='button' onClick={() => setOpen(false)} className='bg-gray-300 text-gray-800 py-2 px-4 rounded'>Cancel</button>
					</div>
				</form>
			) : (
				<div className='mt-4'>
					<button
						onClick={() => {
							setOpen(true);
							setMessage(null);
						}}
						className='bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded transition duration-200'
					>
						Change Password
					</button>
				</div>
			)}
		</SettingSection>
	);
};
export default Security;
