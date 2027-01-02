import React, { useState } from "react";
import { FiDownload, FiMoreVertical, FiTrash2 } from "react-icons/fi";
import toast from "react-hot-toast";
import { apiUrl } from "../../config/api";
import useConversation from "../../zustand/useConversation";

const formatDuration = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

const Message = ({ message, own, senderName, avatar }) => {
  const type = message.type || "text";
  const [optionsOpen, setOptionsOpen] = useState(false);
  const setMessages = useConversation((state) => state.setMessages);

  const downloadFile = async () => {
    try {
      const res = await fetch(apiUrl(`/api/messages/download/${message._id}`), {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Unable to download voice message");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = message.fileName || `voice-message-${message._id}.webm`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const deleteMessage = async (mode) => {
    const label = mode === "deleteForEveryone" ? "Delete for everyone?" : "Delete this message for you?";
    if (!window.confirm(label)) return;
    setOptionsOpen(false);
    try {
      const res = await fetch(apiUrl(`/api/messages/${message._id}`), {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to delete message");
      const currentMessages = useConversation.getState().messages;
      if (mode === "deleteForMe") {
        setMessages(currentMessages.filter((item) => item._id !== message._id));
      } else {
        setMessages(currentMessages.map((item) => item._id === message._id ? data.updatedMessage : item));
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className={`chat ${own ? "chat-end" : "chat-start"}`}>
      <div className="chat-image avatar">
        <div className="w-10 rounded-full">
          <img alt="User avatar" src={avatar || ""} />
        </div>
      </div>
      <div className="chat-header text-slate-400 flex items-center gap-2">
        <span className="font-semibold">{senderName || "User"}</span>
        <time className="text-xs opacity-50">{new Date(message.createdAt).toLocaleTimeString()}</time>
          <div className="relative">
            <button type="button" onClick={() => setOptionsOpen((open) => !open)} className="icon-button w-7 h-7" title="Message options"><FiMoreVertical /></button>
            {optionsOpen && (
              <div className="absolute top-8 right-0 z-50 glass-panel rounded-xl p-2 w-44 text-left">
                <button type="button" onClick={() => deleteMessage("deleteForMe")} className="w-full px-3 py-2 rounded-lg hover:bg-slate-700/70 flex items-center gap-2 text-xs text-slate-200"><FiTrash2 /> Delete for me</button>
                {own && !message.deletedForEveryone && (
                  <button type="button" onClick={() => deleteMessage("deleteForEveryone")} className="w-full px-3 py-2 rounded-lg hover:bg-slate-700/70 flex items-center gap-2 text-xs text-red-300"><FiTrash2 /> Delete for everyone</button>
                )}
              </div>
            )}
          </div>
      </div>
      {message.deletedForEveryone ? (
        <div className="chat-bubble !bg-slate-800/70 !text-slate-400 italic">This message was deleted</div>
      ) : type === "sticker" ? (
        <div className="py-2 px-1 text-6xl leading-none" role="img" aria-label="Sticker">{message.message}</div>
      ) : type === "voice" ? (
        <div className={`chat-bubble flex items-center gap-2 min-w-[220px] ${own ? "!bg-sky-600 !text-white" : "!bg-slate-700 !text-slate-100"}`}>
          <audio controls preload="metadata" src={message.message} className="h-9 w-[190px] max-w-[55vw]" />
          <button type="button" onClick={downloadFile} className="icon-button w-9 h-9 shrink-0" title="Download voice message"><FiDownload /></button>
          <span className="text-xs opacity-70">{formatDuration(message.duration || 0)}</span>
        </div>
      ) : type === "attachment" ? (
        <div className={`chat-bubble min-w-[220px] max-w-[75vw] ${own ? "!bg-sky-600 !text-white" : "!bg-slate-700 !text-slate-100"}`}>
          {message.fileType?.startsWith("image/") && <img src={message.message} alt={message.fileName} className="max-h-64 max-w-full rounded-lg object-contain mb-2" />}
          {message.fileType?.startsWith("video/") && <video controls src={message.message} className="max-h-64 max-w-full rounded-lg mb-2" />}
          {message.fileType?.startsWith("audio/") && <audio controls src={message.message} className="w-full mb-2" />}
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <p className="font-semibold truncate">{message.fileName || "Attachment"}</p>
              <p className="text-xs opacity-70">{message.fileType || "File"} · {Math.ceil((message.fileSize || 0) / 1024)} KB</p>
            </div>
            <button type="button" onClick={downloadFile} className="icon-button w-9 h-9 shrink-0" title="Download attachment"><FiDownload /></button>
          </div>
        </div>
      ) : (
        <div className={`chat-bubble ${own ? "!bg-sky-600 !text-white" : "!bg-slate-700 !text-slate-100"}`}>{message.message}</div>
      )}
      <div className="chat-footer text-slate-500">{own ? "Delivered" : "Received"}</div>
    </div>
  );
};

export default Message;
