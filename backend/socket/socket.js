import { Server } from "socket.io";

let io;
const userSocketMap = new Map();

const broadcastOnlineUsers = () => {
	if (io) io.emit("getOnlineUsers", [...userSocketMap.keys()]);
};

export const initSocket = (httpServer) => {
	const allowedOrigins = new Set([
		"http://localhost:3000",
		"http://localhost:3001",
		...((process.env.CORS_ORIGINS || "").split(",").map((origin) => origin.trim()).filter(Boolean)),
	]);
	io = new Server(httpServer, {
		cors: {
			origin: (origin, callback) => {
				if (!origin || allowedOrigins.has(origin)) return callback(null, true);
				return callback(new Error("Origin is not allowed by CORS"));
			},
			credentials: true,
		},
	});

	io.on("connection", (socket) => {
		const userId = socket.handshake.query.userId;
		if (userId) {
			userSocketMap.set(userId, socket.id);
			broadcastOnlineUsers();
		}
		socket.emit("getOnlineUsers", [...userSocketMap.keys()]);

		socket.on("disconnect", () => {
			if (userId && userSocketMap.get(userId) === socket.id) {
				userSocketMap.delete(userId);
				broadcastOnlineUsers();
			}
		});
	});

	return io;
};

export const getReceiverSocketId = (receiverId) =>
	userSocketMap.get(receiverId.toString());

export const getIO = () => io;