import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuthContext } from "../context/AuthContext";
import { API_BASE_URL } from "../config/api";

const useSocket = () => {
	const [socket, setSocket] = useState(null);
	const { authUser } = useAuthContext();

	useEffect(() => {
		if (!authUser?._id) return;
		const socketUrl =
			process.env.REACT_APP_SOCKET_URL?.trim() ||
			API_BASE_URL ||
			undefined;
		const connection = io(socketUrl, {
			query: { userId: authUser._id },
			withCredentials: true,
		});
		setSocket(connection);
		return () => connection.disconnect();
	}, [authUser?._id]);

	return socket;
};

export default useSocket;
