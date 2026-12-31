import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuthContext } from "../context/AuthContext";

const useSocket = () => {
	const [socket, setSocket] = useState(null);
	const { authUser } = useAuthContext();

	useEffect(() => {
		if (!authUser?._id) return;
		const connection = io("http://localhost:5000", {
			query: { userId: authUser._id },
			withCredentials: true,
		});
		setSocket(connection);
		return () => connection.disconnect();
	}, [authUser?._id]);

	return socket;
};

export default useSocket;
