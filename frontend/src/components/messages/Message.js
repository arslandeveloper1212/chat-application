import React from 'react'

const Message = ({ message, own, senderName, avatar }) => {
  return (
    <div>
    <div className={`chat ${own ? "chat-end" : "chat-start"}`}>
  <div className="chat-image avatar">
    <div className="w-10 rounded-full">
      <img
        alt="Tailwind CSS chat bubble component"
        src={avatar || ""} />
    </div>
  </div>
  <div className="chat-header text-slate-400">
    <span className="font-semibold">{senderName || "User"}</span>
    <time className="text-xs opacity-50">{new Date(message.createdAt).toLocaleTimeString()}</time>
  </div>
  <div className={`chat-bubble ${own ? "!bg-sky-600 !text-white" : "!bg-slate-700 !text-slate-100"}`}>{message.message}</div>
  <div className="chat-footer text-slate-500">{own ? "Delivered" : "Received"}</div>
</div>
    </div>
  )
}

export default Message
