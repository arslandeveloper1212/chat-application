import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import useLogin from '../../hooks/useLogin';
import { FiMessageSquare } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import toast from 'react-hot-toast';
import { apiUrl } from '../../config/api';

const Login = () => {
    const [email , setEmail]= useState("");
    const [password, setPassword]= useState("");

    const {loading, login} = useLogin();

    const handleSubmits = async (e)=>{
        e.preventDefault();
        await login (email,password);
    }

    useEffect(() => {
        const error = new URLSearchParams(window.location.search).get("error");
        if (error === "google_auth_failed") {
            toast.error("Google login failed. Please try again.");
        }
    }, []);

    return (
        <div className='auth-page min-h-screen flex items-center justify-center p-3 sm:p-5'>
            <div className='glass-panel w-full max-w-md rounded-3xl p-5 sm:p-9'>
            <div className='brand-mark w-14 h-14 rounded-2xl flex items-center justify-center text-white mb-5'><FiMessageSquare className="text-2xl"/></div>
            <h1 className='text-3xl font-bold text-white'>Welcome back</h1>
            <p className='text-sm text-slate-400 mt-2 mb-7'>Sign in to continue to Nexus Chat.</p>
                <form onSubmit={handleSubmits}>
                    <div >
                        <label className='block text-sm text-slate-300 mb-2'>
                            <span>Email</span>
                        </label>
                        <input type="email" value={email} placeholder="Enter email" className="surface-input w-full h-12 rounded-xl px-4"
                        onChange={(e)=>setEmail(e.target.value)} />
                    </div>
                    <div >
                        <label className='block text-sm text-slate-300 mb-2 mt-4'>
                            <span>Password</span>
                        </label>
                        <input type="password" placeholder="Enter password" className="surface-input w-full h-12 rounded-xl px-4"
                        value={password}
                        onChange={(e)=>setPassword(e.target.value)}
                        />
                    </div>
                    <div className='mt-3' >
                        <Link to='/signup' className='text-sky-400 py-3 hover:text-sky-300'>Create a new account</Link>
                    </div>

                    <button className='primary-button w-full rounded-xl py-3 mb-6 mt-3' disabled={loading}>
                    {loading ? <span className='loading loading-spinner'></span> : "Login"}
                 </button>
                    <button type="button" onClick={() => window.location.assign(apiUrl("/api/auth/google"))} className='w-full rounded-xl py-3 mb-6 border border-slate-600 text-white flex items-center justify-center gap-2'>
                        <FcGoogle className="text-xl"/> Continue with Google
                    </button>
                </form>
            </div>
        </div>
    )
}

export default Login
