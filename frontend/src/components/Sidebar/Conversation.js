import React from 'react'
import useConversation from '../../zustand/useConversation'

const Conversation = ({conversation, lastIdx, online}) => {
  const setSelectedConversation = useConversation((s) => s.setSelectedConversation)
  return (
    <div>
 
    			<div onClick={() => setSelectedConversation(conversation)} className='flex gap-3 items-center hover:bg-slate-800/80 rounded-xl p-3 cursor-pointer transition'>
    				<div className={`avatar ${online ? "online" : "offline"}`}>
    					<div className='w-12 rounded-full'>
    						<img
    							src={conversation.profilePic}
    							alt='user avatar'
    						/>
    					</div>
    				</div>
    
    				<div className='flex flex-col flex-1'>
    					<div className='flex gap-3 justify-between'>
    						<div><p className='font-semibold text-slate-100'>{conversation.fullName}</p><p className='text-xs text-slate-500'>@{conversation.username}</p></div>
    						<span className={`mt-1 w-2 h-2 rounded-full ${online ? "bg-emerald-400" : "bg-slate-600"}`} title={online ? "Online" : "Offline"}></span>
    					</div>
    				</div>
    			</div>
    
    			{!lastIdx && <div className='mx-3 border-b border-slate-800/70' />}
    
    </div>
  )
}

export default Conversation
