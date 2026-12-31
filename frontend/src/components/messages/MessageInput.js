import React from 'react'
import { BsSend } from "react-icons/bs";
import { useState } from "react";
import useSendMessage from "../../hooks/useSendMessage";
const MessageInput = () => {
  const [message, setMessage] = useState("");
  const { loading, sendMessage } = useSendMessage();
  const submit = async (e) => {
    e.preventDefault();
    await sendMessage(message);
    setMessage("");
  };
  return (
    <div className='flex-shrink-0 p-4 border-t border-slate-700/60 bg-slate-950/25'>
    <form onSubmit={submit}>
     			<div className='w-full relative'>
     				<input
     					type='text'
     					className='surface-input text-sm rounded-xl block w-full py-3.5 pl-4 pr-12'
    					placeholder='Send a message'
              value={message}
              onChange={(e) => setMessage(e.target.value)}
    				/>
    				<button disabled={loading || !message.trim()} type='submit' className='absolute inset-y-1 end-1 w-10 rounded-lg primary-button flex items-center justify-center disabled:opacity-40'>
    					<BsSend className="text-sm"/>
    				</button>
    			</div>
    		</form>
    </div>
  )
}

export default MessageInput
