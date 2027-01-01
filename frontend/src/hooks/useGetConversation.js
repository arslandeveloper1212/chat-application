import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import useSocket from "./useSocket";
import { apiUrl } from "../config/api";

const useGetConversations = () => {
	const [loading, setLoading] = useState(false);
	const [conversations, setConversations] = useState([]);
	const [onlineUsers, setOnlineUsers] = useState([]);
	const socket = useSocket();

	useEffect(() => {
		const getConversations = async () => {
			setLoading(true);
			try {
				const res = await fetch(apiUrl("/api/users/cd"), {
					method: "GET",
					credentials: "include", // Include cookies with request
					cache: "no-store",
					headers: {
						"Content-Type": "application/json",
					},
				});
				
				if (!res.ok) {
					const errorData = await res.json();
					throw new Error(errorData.error || "Failed to fetch conversations");
				}

				const data = await res.json();
				setConversations(data);
			} catch (error) {
				toast.error(error.message); // User-friendly error message
				console.error("Error fetching conversations:", error); // Log error for debugging
			} finally {
				setLoading(false);
			}
		};

		getConversations();
	}, []);

	useEffect(() => {
		if (!socket) return;
		const handleOnlineUsers = (users) => setOnlineUsers(users.map(String));
		socket.on("getOnlineUsers", handleOnlineUsers);
		return () => socket.off("getOnlineUsers", handleOnlineUsers);
	}, [socket]);

	return { loading, conversations, onlineUsers };
};

export default useGetConversations;
