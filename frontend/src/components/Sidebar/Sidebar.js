import React from 'react'
import Conversations from './Conversations'
import LogoutButton from './LogoutButton'
import { useNavigate } from 'react-router-dom'
import { useAuthContext } from '../../context/AuthContext'
import { FiVideo, FiUser, FiMessageSquare } from 'react-icons/fi'

const Sidebar = () => {
  const navigate = useNavigate();
  const { authUser } = useAuthContext();
  return (
    <div className='home-sidebar h-full w-full sm:w-[350px] shrink-0'>
    <div className='border-r border-slate-700/70 p-4 flex flex-col h-full min-h-0 bg-slate-950/45'>
      <div className='flex items-center gap-3 mb-5 flex-shrink-0'>
        <div className='brand-mark w-10 h-10 rounded-xl flex items-center justify-center text-white'><FiMessageSquare /></div>
        <div><p className='text-lg font-bold text-white tracking-tight'>Nexus Chat</p><p className='text-xs text-slate-400'>Secure team messaging</p></div>
      </div>
      <div className='flex items-center gap-3 mb-5 p-3 rounded-xl bg-slate-800/45 border border-slate-700/60 flex-shrink-0'>
        <div className='avatar'>
          <div className='w-12 rounded-full'>
            <img src={authUser?.profilePic || ""} alt={authUser?.fullName || "Profile"} />
          </div>
        </div>
        <div className='text-white min-w-0'>
          <p className='font-semibold'>{authUser?.fullName || "User"}</p>
          <p className='text-xs text-zinc-300'>@{authUser?.username || "username"}</p>
        </div>
      </div>
  		<Conversations />
      <div className='flex-shrink-0 grid grid-cols-3 gap-2 pt-3 border-t border-slate-700/60'>
        <button onClick={() => navigate("/profile")} className="icon-button h-11 flex-col gap-1 text-[10px]" title="Profile"><FiUser className="text-lg"/><span>Profile</span></button>
        <button onClick={() => navigate(`/call/group-${Date.now()}`)} className="icon-button h-11 flex-col gap-1 text-[10px]" title="Start group call"><FiVideo className="text-lg"/><span>Group call</span></button>
        <LogoutButton />
      </div>
   	</div>
    </div>
  )
}

export default Sidebar
