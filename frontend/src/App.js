
import { Toaster } from 'react-hot-toast';
import './App.css';
import Home from './pages/home/Home';
import Login from './pages/login/Login';
import SignUp from './pages/signup/SignUp';
import {Routes, Route, Navigate} from 'react-router-dom';

import { useAuthContext } from './context/AuthContext';
import CallRoom from './pages/call/CallRoom';
import Profile from './pages/profile/Profile';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useSocket from './hooks/useSocket';
import { FiPhoneIncoming, FiPhoneOff, FiVideo } from 'react-icons/fi';

function App() {
  const {authUser} = useAuthContext();
  const navigate = useNavigate();
  const socket = useSocket();
  const [incomingCall, setIncomingCall] = useState(null);

  useEffect(() => {
    if (!socket) return;
    const handleIncoming = (call) => setIncomingCall(call);
    socket.on("call:incoming", handleIncoming);
    return () => socket.off("call:incoming", handleIncoming);
  }, [socket]);

  const acceptCall = () => {
    if (!incomingCall) return;
    navigate(`/call/${incomingCall.roomName}`);
    setIncomingCall(null);
  };

  const declineCall = () => {
    if (!incomingCall) return;
    socket?.emit("call:decline", {
      callerId: incomingCall.callerId,
      receiverName: authUser?.fullName,
    });
    setIncomingCall(null);
  };
  return (
    <div className='app-shell'>
    <Routes>
    <Route path='/' element={authUser ? <Home /> : <Navigate to={"/login"} />} />
				<Route path='/login' element={authUser ? <Navigate to='/' /> : <Login />} />
				<Route path='/signup' element={authUser ? <Navigate to='/' /> : <SignUp />} />
        <Route path='/profile' element={authUser ? <Profile /> : <Navigate to='/login' />} />
        <Route path='/call/:roomName' element={authUser ? <CallRoom /> : <Navigate to='/login' />} />
    </Routes>
   <Toaster position="top-right" toastOptions={{ style: { background: "#172033", color: "#f8fafc", border: "1px solid #334155" } }} />
   {incomingCall && (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-5 bg-slate-950/75 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-sm rounded-3xl p-6 text-center">
        <div className="relative mx-auto w-24 h-24 mb-4">
          <img src={incomingCall.callerPic || ""} alt="" className="w-full h-full rounded-full object-cover border-4 border-sky-400/30" />
          <span className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-sky-500 text-white flex items-center justify-center"><FiPhoneIncoming /></span>
        </div>
        <p className="text-xs uppercase tracking-widest text-sky-400 font-semibold">Incoming video call</p>
        <h2 className="text-2xl font-bold text-white mt-2">{incomingCall.callerName || "Someone"}</h2>
        <p className="text-sm text-slate-400 mt-2">is inviting you to a secure LiveKit room.</p>
        <div className="grid grid-cols-2 gap-3 mt-6">
          <button onClick={declineCall} className="h-12 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 font-semibold flex items-center justify-center gap-2"><FiPhoneOff /> Decline</button>
          <button onClick={acceptCall} className="h-12 rounded-xl primary-button flex items-center justify-center gap-2"><FiVideo /> Accept</button>
        </div>
      </div>
    </div>
   )}
    </div>
    
   
  );
}

export default App;
