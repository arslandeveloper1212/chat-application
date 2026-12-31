
import { Toaster } from 'react-hot-toast';
import './App.css';
import Home from './pages/home/Home';
import Login from './pages/login/Login';
import SignUp from './pages/signup/SignUp';
import {Routes, Route, Navigate} from 'react-router-dom';

import { useAuthContext } from './context/AuthContext';
import CallRoom from './pages/call/CallRoom';
import Profile from './pages/profile/Profile';

function App() {
  const {authUser} = useAuthContext();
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
    </div>
    
   
  );
}

export default App;
