import Conversation from "../models/conversation.model.js";
import Message from '../models/message.model.js';
import { getIO, getReceiverSocketIds } from "../socket/socket.js";
import { v2 as cloudinary } from "cloudinary";

const configureCloudinary = () => {
	const cloudinaryUrl = process.env.CLOUDINARY_URL;
	const hasCredentials =
		process.env.CLOUDINARY_CLOUD_NAME &&
		process.env.CLOUDINARY_API_KEY &&
		process.env.CLOUDINARY_API_SECRET;
	if (!cloudinaryUrl && !hasCredentials) {
		throw new Error("Cloudinary is not configured");
	}
	if (cloudinaryUrl) {
		const parsedUrl = new URL(cloudinaryUrl);
		cloudinary.config({
			cloud_name: parsedUrl.hostname,
			api_key: decodeURIComponent(parsedUrl.username),
			api_secret: decodeURIComponent(parsedUrl.password),
			secure: true,
	});
	} else {
		cloudinary.config({
			cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
			api_key: process.env.CLOUDINARY_API_KEY,
			api_secret: process.env.CLOUDINARY_API_SECRET,
			secure: true,
		});
	}
};

const uploadVoice = (file) => new Promise((resolve, reject) => {
	configureCloudinary();
	const stream = cloudinary.uploader.upload_stream(
		{ folder: "chat-app/voice", resource_type: "video" },
		(error, result) => error ? reject(error) : resolve(result.secure_url)
	);
	stream.end(file.data);
});

const uploadAttachment = (file) => new Promise((resolve, reject) => {
	configureCloudinary();
	const stream = cloudinary.uploader.upload_stream(
		{ folder: "chat-app/attachments", resource_type: "auto" },
		(error, result) => error ? reject(error) : resolve(result.secure_url)
	);
	stream.end(file.data);
});

// export const sendMessage = async (req, res) => {
// 	try {
// 		const { message } = req.body;
// 		const { id: receiverId } = req.params;
// 		const senderId = req.user._id;

// 		let conversation = await Conversation.findOne({
// 			participants: { $all: [senderId, receiverId] },
// 		});

// 		if (!conversation) {
// 			conversation = await Conversation.create({
// 				participants: [senderId, receiverId],
// 			});
// 		}

// 		const newMessage = new Message({
// 			senderId,
// 			receiverId,
// 			message,
// 		});

// 		if (newMessage) {
// 			conversation.messages.push(newMessage._id);
// 		}
//             res.status(201).json(newMessage);
//             console.log(newMessage);
// 		await conversation.save();
// 		await newMessage.save();

// 		// this will run in parallel
// 		// await Promise.all([conversation.save(), newMessage.save()]);

// 		// // SOCKET IO FUNCTIONALITY WILL GO HERE
// 		// const receiverSocketId = getReceiverSocketId(receiverId);
// 		// if (receiverSocketId) {
// 		// 	// io.to(<socket_id>).emit() used to send events to specific client
// 		// 	io.to(receiverSocketId).emit("newMessage", newMessage);
// 		// }

// 		// res.status(201).json(newMessage);
// 	} catch (error) {
// 		console.log("Error in sendMessage controller: ", error.message);
// 		res.status(500).json({ error: "Internal server error" });
// 	}
// };


export const sendMessage = async (req, res) => {
	try {
		const { message, type = "text", duration = 0 } = req.body;
		const { id: receiverId } = req.params;
		const senderId = req.user._id;
		const voiceFile = req.files?.voice;
		const attachmentFile = req.files?.attachment;
		let savedMessage = message;
		let messageType = type;

		if (voiceFile) {
			if (!voiceFile.mimetype?.startsWith("audio/") && !voiceFile.mimetype?.includes("webm")) {
				return res.status(400).json({ error: "Voice recording must be an audio file" });
			}
			savedMessage = await uploadVoice(voiceFile);
			messageType = "voice";
		} else if (attachmentFile) {
			savedMessage = await uploadAttachment(attachmentFile);
			messageType = "attachment";
		} else {
			if (!["text", "sticker"].includes(messageType)) {
				return res.status(400).json({ error: "Unsupported message type" });
			}
			if (typeof message !== "string" || !message.trim()) {
				return res.status(400).json({ error: "Message cannot be empty" });
			}
			savedMessage = message.trim();
		}

		let conversation = await Conversation.findOne({
			participants: { $all: [senderId, receiverId] },
		});

		if (!conversation) {
			conversation = await Conversation.create({
				participants: [senderId, receiverId],
			});
		}

		const newMessage = new Message({
			senderId,
			receiverId,
			message: savedMessage,
			type: messageType,
			duration: messageType === "voice" ? Math.max(0, Number(duration) || 0) : 0,
			fileName: messageType === "voice"
				? String(req.body.fileName || "voice-message.webm")
				: messageType === "attachment"
					? String(req.body.fileName || attachmentFile?.name || "attachment")
					: "",
			fileType: messageType === "attachment" ? String(req.body.fileType || attachmentFile?.mimetype || "application/octet-stream") : "",
			fileSize: messageType === "attachment" ? Math.max(0, Number(req.body.fileSize) || 0) : 0,
		});

		if (newMessage) {
			conversation.messages.push(newMessage._id);
		}

		// await conversation.save();
		// await newMessage.save();

		// this will run in parallel
		await Promise.all([conversation.save(), newMessage.save()]);

		// SOCKET IO FUNCTIONALITY WILL GO HERE
		const receiverSocketIds = getReceiverSocketIds(receiverId);
		receiverSocketIds.forEach((receiverSocketId) => {
			getIO().to(receiverSocketId).emit("newMessage", newMessage);
		});

		res.status(201).json(newMessage);
	} catch (error) {
		console.log("Error in sendMessage controller: ", error.message);
		res.status(500).json({ error: "Internal server error" });
	}
};

export const downloadVoiceMessage = async (req, res) => {
	try {
		const message = await Message.findById(req.params.id);
		if (!message || !["voice", "attachment"].includes(message.type)) {
			return res.status(404).json({ error: "Voice message not found" });
		}
		const userId = String(req.user._id);
		if (String(message.senderId) !== userId && String(message.receiverId) !== userId) {
			return res.status(403).json({ error: "Not authorized to download this voice message" });
		}
		const response = await fetch(message.message);
		if (!response.ok) throw new Error("Unable to download voice recording");
		const buffer = Buffer.from(await response.arrayBuffer());
		const safeName = (message.fileName || `voice-message-${message._id}.webm`)
			.replace(/[^\w.-]+/g, "-")
			.replace(/^-+|-+$/g, "") || `voice-message-${message._id}.webm`;
		res.set({
			"Content-Type": response.headers.get("content-type") || "application/octet-stream",
			"Content-Disposition": `attachment; filename="${safeName}"`,
			"Content-Length": buffer.length,
		});
		res.send(buffer);
	} catch (error) {
		console.log("Error in downloadVoiceMessage controller: ", error.message);
		res.status(500).json({ error: "Unable to download voice message" });
	}
};

export const deleteMessage = async (req, res) => {
	try {
		const { mode } = req.body;
		const message = await Message.findById(req.params.id);
		if (!message) return res.status(404).json({ error: "Message not found" });
		const userId = String(req.user._id);
		const isParticipant = String(message.senderId) === userId || String(message.receiverId) === userId;
		if (!isParticipant) return res.status(403).json({ error: "Not authorized to delete this message" });
		if (mode === "deleteForMe") {
			if (!message.deletedFor.some((id) => String(id) === userId)) message.deletedFor.push(req.user._id);
			await message.save();
			return res.status(200).json({ messageId: message._id, mode });
		}
		if (mode === "deleteForEveryone") {
			if (String(message.senderId) !== userId) return res.status(403).json({ error: "Only the sender can delete for everyone" });
			message.deletedForEveryone = true;
			message.message = "";
			message.type = "text";
			message.fileName = "";
			message.fileType = "";
			message.fileSize = 0;
			message.duration = 0;
			await message.save();
			const updatedMessage = message.toObject();
			const socketIds = [
				...getReceiverSocketIds(message.senderId),
				...getReceiverSocketIds(message.receiverId),
			];
			[...new Set(socketIds)].forEach((socketId) => {
				getIO().to(socketId).emit("deletedMessage", { messageId: message._id, updatedMessage });
			});
			return res.status(200).json({ messageId: message._id, mode, updatedMessage });
		}
		return res.status(400).json({ error: "Invalid delete mode" });
	} catch (error) {
		console.log("Error in deleteMessage controller: ", error.message);
		res.status(500).json({ error: "Unable to delete message" });
	}
};

export const getMessages = async (req, res) => {
	try {
		const { id: userToChatId } = req.params;
		const senderId = req.user._id;

		const conversation = await Conversation.findOne({
			participants: { $all: [senderId, userToChatId] },
		}).populate("messages"); // NOT REFERENCE BUT ACTUAL MESSAGES

		if (!conversation) return res.status(200).json([]);

		const userId = String(senderId);
		const messages = conversation.messages.filter((message) =>
			!message.deletedFor?.some((id) => String(id) === userId)
		);

		res.status(200).json(messages);
	} catch (error) {
		console.log("Error in getMessages controller: ", error.message);
		res.status(500).json({ error: "Internal server error" });
	}
};