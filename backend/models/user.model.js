import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
	{
		fullName: {
			type: String,
			required: true,
		},
		username: {
			type: String,
			required: true,
			unique: true,
		},
		email: {
			type: String,
			unique: true,
			sparse: true,
		},
		password: {
			type: String,
			required: true,
			minlength: 6,
		},
		gender: {
			type: String,
			required: true,
			enum: ["male", "female", "other"],
			default: "other",
		},
		profilePic: {
			type: String,
			default: "",
		},
		authProvider: {
			type: String,
			enum: ["local", "google"],
			default: "local",
		},
		googleId: {
			type: String,
			unique: true,
			sparse: true,
		},
		// createdAt, updatedAt => Member since <createdAt>
	},
	{ timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;