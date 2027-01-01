import User from "../models/user.model.js";
import generateTokenAndSetCookie from "../utils/generateToken.js";
import bcrypt from 'bcryptjs';
import { v2 as cloudinary } from "cloudinary";
import { getCookieClearOptions } from "../utils/cookieOptions.js";

const uploadProfilePic = (file) => new Promise((resolve, reject) => {
	const stream = cloudinary.uploader.upload_stream(
		{ folder: "chat-app/profiles", resource_type: "image" },
		(error, result) => error ? reject(error) : resolve(result.secure_url)
	);
	stream.end(file.data);
});

export const signup = async (req, res) => {
	try {
		const { fullName, username, password, confirmPassword, gender } = req.body;
        console.log(fullName, username, password, confirmPassword, gender);

		if (password !== confirmPassword) {
			return res.status(400).json({ error: "Passwords don't match" });
		}

         // Validate req.body fields
         if (!fullName || !username || !password || !confirmPassword || !gender) {
            return res.status(400).json({ error: "Missing required fields" });
        }

		const user = await User.findOne({ username });

		if (user) {
			return res.status(400).json({ error: "Username already exists" });
		}

		// HASH PASSWORD HERE
		const salt = await bcrypt.genSalt(10);
		const hashedPassword = await bcrypt.hash(password, salt);

		// https://avatar-placeholder.iran.liara.run/

		const boyProfilePic = `https://avatar.iran.liara.run/public/boy?username=${username}`;
		const girlProfilePic = `https://avatar.iran.liara.run/public/girl?username=${username}`;
		let profilePic = gender === "male" ? boyProfilePic : girlProfilePic;
		const uploadedFile = req.files?.profilePic;
		if (uploadedFile) {
			if (!uploadedFile.mimetype?.startsWith("image/")) {
				return res.status(400).json({ error: "Profile picture must be an image" });
			}
			const cloudinaryUrl = process.env.CLOUDINARY_URL;
			const hasIndividualCredentials =
				process.env.CLOUDINARY_CLOUD_NAME &&
				process.env.CLOUDINARY_API_KEY &&
				process.env.CLOUDINARY_API_SECRET;
			if (!cloudinaryUrl && !hasIndividualCredentials) {
				return res.status(503).json({ error: "Cloudinary is not configured" });
			}
			if (cloudinaryUrl) {
				const parsedUrl = new URL(cloudinaryUrl);
				if (parsedUrl.protocol !== "cloudinary:" || !parsedUrl.hostname || !parsedUrl.username || !parsedUrl.password) {
					return res.status(503).json({ error: "Cloudinary URL is invalid" });
				}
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
			profilePic = await uploadProfilePic(uploadedFile);
		}

		const newUser = new User({
			fullName,
			username,
			password: hashedPassword,
			gender,
			profilePic,
		});

		if (newUser) {
			await newUser.save();
			res.cookie("jwt", "", { maxAge: 0 });

			res.status(201).json({
				_id: newUser._id,
				fullName: newUser.fullName,
				username: newUser.username,
				profilePic: newUser.profilePic,
			});
		} else {
			res.status(400).json({ error: "Invalid user data" });
		}
	} catch (error) {
		console.log("Error in signup controller", error.message);
		res.status(500).json({ error: "Internal Server Error" });
	}
};

export const login = async (req, res) => {
	try {
		const { username, password } = req.body;
		const user = await User.findOne({ username });
		const isPasswordCorrect = await bcrypt.compare(password, user?.password || "");

		if (!user || !isPasswordCorrect) {
			return res.status(400).json({ error: "Invalid username or password" });
		}

		generateTokenAndSetCookie(user._id, res);

		res.status(200).json({
			_id: user._id,
			fullName: user.fullName,
			username: user.username,
			profilePic: user.profilePic,
		});
	} catch (error) {
		console.log("Error in login controller", error.message);
		res.status(500).json({ error: "Internal Server Error" });
	}
};


export const logout = (req, res) => {
	try {
		res.clearCookie("jwt", getCookieClearOptions());
		res.status(200).json({ message: "Logged out successfully" });
	} catch (error) {
		console.log("Error in logout controller", error.message);
		res.status(500).json({ error: "Internal Server Error" });
	}
};

export const getMe = (req, res) => {
	res.status(200).json({
		_id: req.user._id,
		fullName: req.user.fullName,
		username: req.user.username,
		gender: req.user.gender,
		profilePic: req.user.profilePic,
	});
};

export const updateProfile = async (req, res) => {
	try {
		const { fullName, username, profilePic } = req.body;
		if (username && username !== req.user.username) {
			const existing = await User.findOne({ username });
			if (existing) return res.status(400).json({ error: "Username already exists" });
		}
		const updated = await User.findByIdAndUpdate(
			req.user._id,
			{ ...(fullName && { fullName }), ...(username && { username }), ...(profilePic && { profilePic }) },
			{ new: true, runValidators: true }
		).select("-password");
		res.status(200).json(updated);
	} catch (error) {
		res.status(500).json({ error: "Internal server error" });
	}
};

