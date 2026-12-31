import React from 'react'
import Conversation from './Conversation'
import useGetConversations from "../../hooks/useGetConversation";
import { useState } from "react";
import SearchInput from "./SearchInput";
const Conversations = () => {
  const { loading, conversations, onlineUsers } = useGetConversations();
  const [searchTerm, setSearchTerm] = useState("");
  const filteredConversations = conversations.filter((conversation) =>
    `${conversation.fullName} ${conversation.username}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  console.log(conversations)
  return (
    <div className='flex flex-col flex-1 min-h-0'>
      <SearchInput onSearch={setSearchTerm} />
      <div className='divider px-3'></div>
      <div className='py-2 flex flex-col overflow-y-auto min-h-0 flex-1'>
			{filteredConversations.map((conversation, idx) => (
				<Conversation
					key={conversation._id}
					conversation={conversation}
          online={onlineUsers.includes(String(conversation._id))}
					lastIdx={idx === filteredConversations.length - 1}
				/>
			))}

			{loading ? <span className='loading loading-spinner mx-auto'></span> : null}
      </div>
		</div>
  )
}

export default Conversations
