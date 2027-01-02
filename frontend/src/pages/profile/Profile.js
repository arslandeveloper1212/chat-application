import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../../context/AuthContext";
import { FiArrowLeft, FiSave, FiUser } from "react-icons/fi";
import { apiUrl } from "../../config/api";

const Profile = () => {
	const { authUser, setAuthUser } = useAuthContext();
	const navigate = useNavigate();
	const [fullName, setFullName] = useState(authUser?.fullName || "");
	const [username, setUsername] = useState(authUser?.username || "");
	const [profilePic, setProfilePic] = useState(authUser?.profilePic || "");

	const save = async (e) => {
		e.preventDefault();
		try {
			const res = await fetch(apiUrl("/api/auth/profile"), {
				method: "PATCH",
				credentials: "include",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ fullName, username, profilePic }),
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Unable to update profile");
			localStorage.setItem("chat-user", JSON.stringify(data));
			setAuthUser(data);
			toast.success("Profile updated");
		} catch (error) {
			toast.error(error.message);
		}
	};

	return (
		<div className="auth-page min-h-screen flex items-center justify-center p-3 sm:p-5">
		<div className="glass-panel p-5 sm:p-9 rounded-3xl text-white w-full max-w-lg">
			<button onClick={() => navigate("/")} className="icon-button px-3 py-2 mb-5 gap-2 text-sm"><FiArrowLeft/> Back to chat</button>
			<div className="brand-mark w-14 h-14 rounded-2xl flex items-center justify-center mb-5"><FiUser className="text-2xl"/></div>
			<h1 className="text-3xl font-bold mb-2">Profile settings</h1>
			<p className="text-sm text-slate-400 mb-6">Manage how other users see you.</p>
			<form onSubmit={save} className="flex flex-col gap-3">
				<label className="text-sm text-slate-300">Full name<input value={fullName} onChange={(e) => setFullName(e.target.value)} className="surface-input mt-2 w-full h-11 rounded-xl px-4" placeholder="Full name" /></label>
				<label className="text-sm text-slate-300">Username<input value={username} onChange={(e) => setUsername(e.target.value)} className="surface-input mt-2 w-full h-11 rounded-xl px-4" placeholder="Username" /></label>
				<label className="text-sm text-slate-300">Profile picture URL<input value={profilePic} onChange={(e) => setProfilePic(e.target.value)} className="surface-input mt-2 w-full h-11 rounded-xl px-4" placeholder="https://..." /></label>
				<button className="primary-button rounded-xl py-3 flex items-center justify-center gap-2"><FiSave/> Save profile</button>
			</form>
		</div></div>
	);
};

export default Profile;
