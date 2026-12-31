import React from 'react'
import { BiLogOutCircle } from "react-icons/bi";
import useLogout from '../../hooks/useLogout';
const LogoutButton = () => {
  const {loading,logout}=useLogout();
  return (
    <button onClick={logout} disabled={loading} className='icon-button h-11 flex-col gap-1 text-[10px] text-slate-400' title="Log out">
    {!loading ? (
      <><BiLogOutCircle className='text-lg' /><span>Log out</span></>
    ): (
      <><span className='loading loading-spinner loading-sm'></span><span>Logging out</span></>
    )}
  
    </button>
  )
}

export default LogoutButton
