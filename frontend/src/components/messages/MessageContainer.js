import React from 'react'
import Messages from './Messages'
import MessageInput from './MessageInput'
import { TiMessages } from "react-icons/ti";
import { FiVideo, FiShield } from "react-icons/fi";
import useConversation from "../../zustand/useConversation";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../../context/AuthContext";
import { FiArrowLeft } from "react-icons/fi";
import useSocket from "../../hooks/useSocket";
const MessageContainer = () => {
	const selectedConversation = useConversation((s) => s.selectedConversation);
	const navigate = useNavigate();
	const { authUser } = useAuthContext();
	const setSelectedConversation = useConversation((s) => s.setSelectedConversation);
	const socket = useSocket();
	const noChatSelected = !selectedConversation;
	return (

		<div className='home-chat flex flex-col flex-1 min-w-0 min-h-0 h-full bg-slate-900/25'>
			{noChatSelected ? (<NoChatSelected fullName={authUser?.fullName} />) : (
				<div className='flex flex-col flex-1 min-h-0 h-full'>
					<div className='h-[74px] px-3 sm:px-5 border-b border-slate-700/70 flex items-center justify-between bg-slate-950/35'>
						<div className="flex items-center gap-2 min-w-0">
							<button onClick={() => setSelectedConversation(null)} className="mobile-back-button icon-button w-10 h-10 shrink-0" title="Back to conversations"><FiArrowLeft /></button>
							<div className="min-w-0"><p className='text-xs text-sky-400 font-semibold uppercase tracking-wider'>Conversation</p><p className='text-white font-bold truncate'>{selectedConversation.fullName}</p></div>
						</div>
						<button onClick={() => {
							const roomName = `dm-${[authUser._id, selectedConversation._id].sort().join("-")}`;
							socket?.emit("call:invite", {
								receiverId: selectedConversation._id,
								roomName,
								callerName: authUser.fullName,
								callerPic: authUser.profilePic,
							});
							navigate(`/call/${roomName}`);
						}} className="primary-button px-4 py-2 rounded-xl flex items-center gap-2"><FiVideo /> Video call</button>
					</div>

					<Messages />
					<MessageInput />

				</div>)}
			{/* Header */}
			</div>
			)
			
}	

			export default MessageContainer


const NoChatSelected = ({ fullName }) => {
	
	return (
			<div className='flex items-center justify-center w-full h-full'>
				<div className='px-6 text-center text-slate-300 flex flex-col items-center gap-4 max-w-md'>
					<div className='brand-mark w-20 h-20 rounded-3xl flex items-center justify-center text-white'><TiMessages className='text-4xl' /></div>
					<p className='text-2xl font-bold text-white'>Welcome back, {fullName || "User"}</p>
					<p className='text-sm text-slate-400'>Select a conversation to start messaging, or begin a secure video call from any chat.</p>
					<div className='flex items-center gap-2 text-xs text-slate-500'><FiShield /> End-to-end workflow ready</div>
				</div>
			</div>
			);
};
