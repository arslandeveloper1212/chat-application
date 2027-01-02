import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
	LiveKitRoom,
	RoomAudioRenderer,
	GridLayout,
	ParticipantTile,
	ControlBar,
	useTracks,
	useTrackRefContext,
	useParticipantInfo,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import "@livekit/components-styles/themes/default";
import "@livekit/components-styles/components";
import "@livekit/components-styles/prefabs";
import { FiArrowLeft, FiShield } from "react-icons/fi";
import useSocket from "../../hooks/useSocket";
import toast from "react-hot-toast";
import { apiUrl } from "../../config/api";

const CallRoom = () => {
	const { roomName } = useParams();
	const navigate = useNavigate();
	const [token, setToken] = useState("");
	const [error, setError] = useState("");
	const [mediaError, setMediaError] = useState("");
	const socket = useSocket();

	useEffect(() => {
		const createToken = async () => {
			try {
				const res = await fetch(apiUrl("/api/calls/token"), {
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

	if (error) return <div className="auth-page min-h-screen flex items-center justify-center p-3 sm:p-5"><div className="glass-panel p-5 sm:p-8 rounded-3xl text-center max-w-md"><p className="text-red-400 font-semibold mb-3">Unable to join call</p><p className="text-slate-300 mb-5">{error}</p><button className="primary-button px-5 py-2 rounded-xl" onClick={() => navigate("/")}>Back to chat</button></div></div>;
	if (!token) return <div className="auth-page min-h-screen flex items-center justify-center p-3"><div className="text-center"><span className="loading loading-spinner loading-lg text-sky-400"></span><p className="text-white mt-4 font-semibold">Preparing secure call...</p><p className="text-slate-500 text-sm mt-1">Connecting to LiveKit</p></div></div>;

	return (
		<div className="call-room bg-slate-950 relative">
			<div className="absolute z-50 top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
				<button onClick={() => navigate("/")} className="pointer-events-auto glass-panel px-3 py-2 rounded-xl text-white flex items-center gap-2"><FiArrowLeft/> <span className="call-back-text">Back to chat</span></button>
				<div className="glass-panel px-3 py-2 rounded-xl text-xs text-slate-300 flex items-center gap-2"><FiShield className="text-emerald-400"/> <span className="call-status-text">Secure LiveKit room</span></div>
			</div>
			{mediaError && <div className="absolute z-50 top-20 left-1/2 -translate-x-1/2 glass-panel px-4 py-2 rounded-xl text-sm text-amber-300">{mediaError}</div>}
			<LiveKitRoom
				video
				audio
				token={token}
				serverUrl={process.env.REACT_APP_LIVEKIT_URL}
				connect
				data-lk-theme="default"
				className="livekit-call-container"
				style={{ height: "100%" }}
				onMediaDeviceFailure={(failure) => setMediaError(failure?.message || "Camera or microphone unavailable. Check browser permissions.")}
				onDisconnected={() => navigate("/")}
			>
				<CustomVideoConference />
				<RoomAudioRenderer />
			</LiveKitRoom>
		</div>
	);
};

const CustomVideoConference = () => {
	const trackRefs = useTracks(
		[{ source: Track.Source.Camera, withPlaceholder: true }, Track.Source.ScreenShare],
		{ onlySubscribed: false }
	);
	return (
		<div className="custom-video-conference">
			<GridLayout tracks={trackRefs}>
				<ProfileParticipantTile />
			</GridLayout>
			<ControlBar variation="verbose" />
		</div>
	);
};

const ProfileParticipantTile = () => {
	const trackRef = useTrackRefContext();
	const { metadata } = useParticipantInfo({ participant: trackRef.participant });
	let profilePic = "";
	try {
		profilePic = JSON.parse(metadata || "{}").profilePic || "";
	} catch {
		profilePic = "";
	}
	const isCamera = trackRef.source === Track.Source.Camera;
	return (
		<div className="custom-participant-tile">
			<ParticipantTile trackRef={trackRef} />
			{isCamera && profilePic && (
				<div className="profile-fallback">
					<img src={profilePic} alt="Participant profile" />
				</div>
			)}
		</div>
	);
};

export default CallRoom;
