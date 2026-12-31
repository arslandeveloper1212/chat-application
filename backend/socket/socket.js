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
			const socketIds = userSocketMap.get(userId) || new Set();
			socketIds.add(socket.id);
			userSocketMap.set(userId, socketIds);
			broadcastOnlineUsers();
		}
		socket.emit("getOnlineUsers", [...userSocketMap.keys()]);

		socket.on("disconnect", () => {
			if (userId) {
				const socketIds = userSocketMap.get(userId);
				socketIds?.delete(socket.id);
				if (!socketIds?.size) userSocketMap.delete(userId);
				broadcastOnlineUsers();
			}
		});

		socket.on("call:invite", ({ receiverId, roomName, callerName, callerPic }) => {
			const receiverSocketIds = userSocketMap.get(String(receiverId));
			if (!receiverSocketIds?.size) {
				socket.emit("call:offline", { receiverId });
				return;
			}
			receiverSocketIds.forEach((receiverSocketId) => {
				io.to(receiverSocketId).emit("call:incoming", {
				callerId: String(userId),
				callerName,
				callerPic,
				roomName,
				});
			});
		});

		socket.on("call:decline", ({ callerId, receiverName }) => {
			const callerSocketIds = userSocketMap.get(String(callerId));
			callerSocketIds?.forEach((callerSocketId) => {
				io.to(callerSocketId).emit("call:declined", { receiverName });
			});
		});
	});

	return io;
};

export const getReceiverSocketId = (receiverId) =>
	userSocketMap.get(receiverId.toString())?.values().next().value;

export const getIO = () => io;