import React from 'react'
import Message from './Message';
import useGetMessages from '../../hooks/useGetMessages';
import { useAuthContext } from '../../context/AuthContext';
import useConversation from '../../zustand/useConversation';

const Messages = () => {
  const { messages } = useGetMessages();
  const { authUser } = useAuthContext();
  const selectedConversation = useConversation((s) => s.selectedConversation);
    	return (
    		<div className='px-4 flex-1 overflow-y-auto min-h-0'>
          {messages.map((message) => {
            const own = String(message.senderId) === String(authUser._id);
            return (
              <Message
                key={message._id}
                message={message}
                own={own}
                senderName={own ? authUser.fullName : selectedConversation?.fullName}
                avatar={own ? authUser.profilePic : selectedConversation?.profilePic}
              />
            );
          })}
    			
    		</div>
    	);
    };
    export default Messages;
