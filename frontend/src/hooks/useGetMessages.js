import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import useConversation from "../zustand/useConversation";
import useSocket from "./useSocket";
import { apiUrl } from "../config/api";

const useGetMessages = () => {
	const [loading, setLoading] = useState(false);
	const { selectedConversation, messages, setMessages } = useConversation();
	const socket = useSocket();

	useEffect(() => {
		if (!selectedConversation?._id) return;
		const getMessages = async () => {
			setLoading(true);
			try {
				const res = await fetch(apiUrl(`/api/messages/${selectedConversation._id}`), {
					credentials: "include",
				});
				const data = await res.json();
				if (!res.ok) throw new Error(data.error || "Unable to load messages");
				setMessages(data);
			} catch (error) {
				toast.error(error.message);
			} finally {
				setLoading(false);
			}
		};
		getMessages();
	}, [selectedConversation?._id, setMessages]);

	useEffect(() => {
		if (!socket) return;
		const handleMessage = (message) => {
			if (
				message.senderId === selectedConversation?._id ||
				message.receiverId === selectedConversation?._id
			) {
				const currentMessages = useConversation.getState().messages;
				setMessages([...currentMessages, message]);
			}
		};
		const handleDeletedMessage = ({ messageId, updatedMessage }) => {
			const currentMessages = useConversation.getState().messages;
			if (updatedMessage) {
				setMessages(currentMessages.map((item) => item._id === messageId ? updatedMessage : item));
			}
		};
		socket.on("newMessage", handleMessage);
		socket.on("deletedMessage", handleDeletedMessage);
		return () => {
			socket.off("newMessage", handleMessage);
			socket.off("deletedMessage", handleDeletedMessage);
		};
	}, [socket, selectedConversation?._id, setMessages]);

	return { loading, messages };
};

export default useGetMessages;
