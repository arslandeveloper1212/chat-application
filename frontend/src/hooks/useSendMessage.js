import { useState } from "react";
import toast from "react-hot-toast";
import useConversation from "../zustand/useConversation";
import { apiUrl } from "../config/api";

const useSendMessage = () => {
	const [loading, setLoading] = useState(false);
	const { selectedConversation, setMessages } = useConversation();

	const sendMessage = async (payload) => {
		if (!selectedConversation?._id) return false;
		setLoading(true);
		try {
			const isVoice = payload?.type === "voice";
			const isAttachment = payload?.type === "attachment";
			const options = {
				method: "POST",
				credentials: "include",
			};
			if (isVoice) {
				const formData = new FormData();
				const extension = payload.blob.type.includes("mp4") ? "m4a" : "webm";
				formData.append("voice", payload.blob, `voice-message.${extension}`);
				formData.append("type", "voice");
				formData.append("duration", String(payload.duration || 0));
				formData.append("fileName", `voice-message.${extension}`);
				options.body = formData;
			} else if (isAttachment) {
				const formData = new FormData();
				formData.append("attachment", payload.file);
				formData.append("type", "attachment");
				formData.append("fileName", payload.file.name);
				formData.append("fileType", payload.file.type || "application/octet-stream");
				formData.append("fileSize", String(payload.file.size));
				options.body = formData;
			} else {
				options.headers = { "Content-Type": "application/json" };
				options.body = JSON.stringify(payload);
			}
			const res = await fetch(apiUrl(`/api/messages/send/${selectedConversation._id}`), {
				...options,
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Unable to send message");
			const currentMessages = useConversation.getState().messages;
			setMessages([...currentMessages, data]);
			return true;
		} catch (error) {
			toast.error(error.message);
			return false;
		} finally {
			setLoading(false);
		}
	};

	return { loading, sendMessage };
};

export default useSendMessage;
