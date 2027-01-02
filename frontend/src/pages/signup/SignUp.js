import React, { useState } from 'react'
import GenderCheckBox from './GenderCheckBox'
import { Link, useNavigate } from 'react-router-dom'
import useSignup from '../../hooks/useSignup'
import { FiMessageSquare, FiUpload } from 'react-icons/fi'
import { FcGoogle } from 'react-icons/fc'
import { apiUrl } from '../../config/api'

const SignUp = () => {
    const [inputs,setInputs] = useState({
        fullName: "",
        email: "",
        password:"",
        confirmPassword:"",
        gender: "",
        profilePic: null,
    })
    const [preview, setPreview] = useState("");

    const {loading, signup} = useSignup();
    const navigate = useNavigate();

    const handleCheckboxChange = (gender)=>{
        setInputs({...inputs, gender});
    }

    const handleProfilePic = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setInputs({...inputs, profilePic: file});
        setPreview(URL.createObjectURL(file));
    }

    const HandleSubmit = async (e) =>{
        e.preventDefault();
        const success = await signup(inputs);
        if (success) navigate("/login");
    }

    return (
        <div className='auth-page min-h-screen flex items-center justify-center p-3 sm:p-5 py-6 sm:py-10'>
            <div className='glass-panel w-full max-w-lg rounded-3xl p-5 sm:p-9'>
            <div className='brand-mark w-12 h-12 rounded-xl flex items-center justify-center text-white mb-4'><FiMessageSquare className="text-xl"/></div>
            <h1 className='text-3xl font-bold text-white'>Create your account</h1>
            <p className='text-sm text-slate-400 mt-2 mb-6'>Start chatting and calling securely.</p>
                <form onSubmit={HandleSubmit}>
                <div className='flex flex-col items-center gap-2 mb-3'>
                    {preview ? <img src={preview} alt="Profile preview" className="w-24 h-24 rounded-full object-cover" /> : null}
                    <label className='icon-button px-4 py-2 text-sm text-sky-400 border border-slate-700 cursor-pointer'><FiUpload/> Choose profile picture<input type="file" accept="image/*" onChange={handleProfilePic} className="hidden" /></label>
                    <span className="text-xs text-zinc-300">Optional profile picture (max 5 MB)</span>
                </div>
                <div >
                <label className='block text-sm text-slate-300 mb-2'>
                    <span>Full name</span>
                </label>
                <input type="text" placeholder="Enter full name" className="surface-input w-full h-11 rounded-xl px-4"
                value={inputs.fullName}
                onChange={(e)=>setInputs({...inputs, fullName:e.target.value})}
                />
            </div>
                    <div >
                        <label className='block text-sm text-slate-300 mb-2 mt-4'>
                            <span>Email</span>
                        </label>
                        <input type="email" placeholder="Enter email" className="surface-input w-full h-11 rounded-xl px-4" 
                        value={inputs.email}
                        onChange={(e)=>setInputs({...inputs, email:e.target.value})}
                        />
                    </div>
                    <div >
                        <label className='block text-sm text-slate-300 mb-2 mt-4'>
                            <span>Password</span>
                        </label>
                        <input type="password" placeholder="Create password" className="surface-input w-full h-11 rounded-xl px-4"
                        value={inputs.password}
                        onChange={(e)=>setInputs({...inputs, password:e.target.value})}
                        />
                    </div>

                    <div >
                    <label className='block text-sm text-slate-300 mb-2 mt-4'>
                        <span>Confirm password</span>
                    </label>
                    <input type="password" placeholder="Confirm password" className="surface-input w-full h-11 rounded-xl px-4" 
                    value={inputs.confirmPassword}
                    onChange={(e)=>setInputs({...inputs, confirmPassword:e.target.value})}
                    />
                </div>

                <GenderCheckBox onCheckboxChange={handleCheckboxChange}  selectedgender={inputs.gender}/>

                    <div className='mt-3' >
                        <Link to='/login' className='text-sky-400 py-3 hover:text-sky-300'>Already have an account? Sign in</Link>
                    </div>
                        
                    <button type="submit" className='primary-button w-full rounded-xl py-3 mb-6 mt-3' disabled={loading} >
                    {loading ? <span className='loading loading-spinner'></span> : "SignUp" }
                   </button>
                    <button type="button" onClick={() => window.location.assign(apiUrl("/api/auth/google"))} className='w-full rounded-xl py-3 mb-6 border border-slate-600 text-white flex items-center justify-center gap-2'>
                        <FcGoogle className="text-xl"/> Continue with Google
                    </button>
                </form>
            </div>
        </div>
    )
}

export default SignUp
