import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { LiveKitRoom, VideoConference, RoomAudioRenderer } from "@livekit/components-react";
import "@livekit/components-styles/themes/default";
import "@livekit/components-styles/components";
import "@livekit/components-styles/prefabs";
import { FiArrowLeft, FiShield } from "react-icons/fi";

const CallRoom = () => {
	const { roomName } = useParams();
	const navigate = useNavigate();
	const [token, setToken] = useState("");
	const [error, setError] = useState("");

	useEffect(() => {
		const createToken = async () => {
			try {
				const res = await fetch("http://localhost:5000/api/calls/token", {
					method: "POST",
					credentials: "include",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ roomName }),
				});
				const data = await res.json();
				if (!res.ok) throw new Error(data.error || "Unable to join call");
				setToken(data.token);
			} catch (error) {
				setError(error.message);
			}
		};
		createToken();
	}, [roomName]);

	if (error) return <div className="min-h-screen flex items-center justify-center p-5"><div className="glass-panel p-8 rounded-3xl text-center max-w-md"><p className="text-red-400 font-semibold mb-3">Unable to join call</p><p className="text-slate-300 mb-5">{error}</p><button className="primary-button px-5 py-2 rounded-xl" onClick={() => navigate("/")}>Back to chat</button></div></div>;
	if (!token) return <div className="min-h-screen flex items-center justify-center"><div className="text-center"><span className="loading loading-spinner loading-lg text-sky-400"></span><p className="text-white mt-4 font-semibold">Preparing secure call...</p><p className="text-slate-500 text-sm mt-1">Connecting to LiveKit</p></div></div>;

	return (
		<div className="call-room h-screen bg-slate-950 relative">
			<div className="absolute z-50 top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
				<button onClick={() => navigate("/")} className="pointer-events-auto glass-panel px-3 py-2 rounded-xl text-white flex items-center gap-2"><FiArrowLeft/> Back to chat</button>
				<div className="glass-panel px-3 py-2 rounded-xl text-xs text-slate-300 flex items-center gap-2"><FiShield className="text-emerald-400"/> Secure LiveKit room</div>
			</div>
			<LiveKitRoom
				video
				audio
				token={token}
				serverUrl={process.env.REACT_APP_LIVEKIT_URL}
				connect
				data-lk-theme="default"
				className="livekit-call-container"
				style={{ height: "100%" }}
				onDisconnected={() => navigate("/")}
			>
				<VideoConference />
				<RoomAudioRenderer />
			</LiveKitRoom>
		</div>
	);
};

export default CallRoom;
