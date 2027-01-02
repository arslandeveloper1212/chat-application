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
			const options = {
				method: "POST",
				credentials: "include",
			};
			if (isVoice) {
				const formData = new FormData();
				formData.append("voice", payload.blob, "voice-message.webm");
				formData.append("type", "voice");
				formData.append("duration", String(payload.duration || 0));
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
