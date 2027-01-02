import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
	{
		senderId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
		receiverId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
		message: {
			type: String,
			required: true,
		},
		type: {
			type: String,
			enum: ["text", "sticker", "voice", "attachment"],
			default: "text",
		},
		duration: {
			type: Number,
			default: 0,
		},
		fileName: { type: String, default: "" },
		fileType: { type: String, default: "" },
		fileSize: { type: Number, default: 0 },
		deletedFor: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
		deletedForEveryone: { type: Boolean, default: false },
		// createdAt, updatedAt
	},
	{ timestamps: true }
);

const Message = mongoose.model("Message", messageSchema);

export default Message;