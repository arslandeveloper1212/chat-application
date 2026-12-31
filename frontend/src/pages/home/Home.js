import React from 'react'
import Sidebar from '../../components/Sidebar/Sidebar'
import MessageContainer from '../../components/messages/MessageContainer'

const Home = () => {
  return (
    <div className='min-h-screen p-3 sm:p-5 lg:p-7 flex items-center justify-center'>
    <div className='glass-panel flex w-full max-w-[1500px] h-[calc(100vh-24px)] sm:h-[calc(100vh-40px)] lg:h-[calc(100vh-56px)] rounded-2xl overflow-hidden'>
    <Sidebar />
   <MessageContainer/>
  </div>
    </div>
  )
}

export default Home
