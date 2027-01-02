import React from "react";
import { FiDownload } from "react-icons/fi";
import toast from "react-hot-toast";
import { apiUrl } from "../../config/api";

const formatDuration = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

const Message = ({ message, own, senderName, avatar }) => {
  const type = message.type || "text";

  const downloadVoice = async () => {
    try {
      const res = await fetch(apiUrl(`/api/messages/download/${message._id}`), {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Unable to download voice message");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `voice-message-${message._id}.webm`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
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
      <div className="chat-header text-slate-400">
        <span className="font-semibold">{senderName || "User"}</span>
        <time className="text-xs opacity-50">{new Date(message.createdAt).toLocaleTimeString()}</time>
      </div>
      {type === "sticker" ? (
        <div className="py-2 px-1 text-6xl leading-none" role="img" aria-label="Sticker">{message.message}</div>
      ) : type === "voice" ? (
        <div className={`chat-bubble flex items-center gap-2 min-w-[220px] ${own ? "!bg-sky-600 !text-white" : "!bg-slate-700 !text-slate-100"}`}>
          <audio controls preload="metadata" src={message.message} className="h-9 w-[190px] max-w-[55vw]" />
          <button type="button" onClick={downloadVoice} className="icon-button w-9 h-9 shrink-0" title="Download voice message"><FiDownload /></button>
          <span className="text-xs opacity-70">{formatDuration(message.duration || 0)}</span>
        </div>
      ) : (
        <div className={`chat-bubble ${own ? "!bg-sky-600 !text-white" : "!bg-slate-700 !text-slate-100"}`}>{message.message}</div>
      )}
      <div className="chat-footer text-slate-500">{own ? "Delivered" : "Received"}</div>
    </div>
  );
};

export default Message;
