import { useState } from "react";
import toast from "react-hot-toast";
import useConversation from "../zustand/useConversation";
import { apiUrl } from "../config/api";

const useSendMessage = () => {
	const [loading, setLoading] = useState(false);
	const { selectedConversation, setMessages } = useConversation();

	const sendMessage = async (message) => {
		if (!message.trim() || !selectedConversation?._id) return;
		setLoading(true);
		try {
			const res = await fetch(apiUrl(`/api/messages/send/${selectedConversation._id}`), {
				method: "POST",
				credentials: "include",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ message }),
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || "Unable to send message");
			const currentMessages = useConversation.getState().messages;
			setMessages([...currentMessages, data]);
		} catch (error) {
			toast.error(error.message);
		} finally {
			setLoading(false);
		}
	};

	return { loading, sendMessage };
};

export default useSendMessage;
