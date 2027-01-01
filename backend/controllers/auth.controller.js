import User from "../models/user.model.js";
import generateTokenAndSetCookie from "../utils/generateToken.js";
import bcrypt from 'bcryptjs';
import crypto from "crypto";
import { v2 as cloudinary } from "cloudinary";
import { getCookieClearOptions } from "../utils/cookieOptions.js";

const uploadProfilePic = (file) => new Promise((resolve, reject) => {
	const stream = cloudinary.uploader.upload_stream(
		{ folder: "chat-app/profiles", resource_type: "image" },
		(error, result) => error ? reject(error) : resolve(result.secure_url)
	);
	stream.end(file.data);
});

const isValidEmail = (email) =>
	/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const normalizeEmail = (value) => value?.trim().toLowerCase() || "";

const googleRedirectUri = () =>
	process.env.GOOGLE_REDIRECT_URI ||
	"https://chat-application-production-791e345d.up.railway.app/api/auth/google/callback";

export const signup = async (req, res) => {
	try {
		const { fullName, email, username, password, confirmPassword, gender } = req.body;
		const normalizedEmail = normalizeEmail(email || username);
		if (password !== confirmPassword) {
			return res.status(400).json({ error: "Passwords don't match" });
		}

         // Validate req.body fields
         if (!fullName || !normalizedEmail || !password || !confirmPassword || !gender) {
            return res.status(400).json({ error: "Missing required fields" });
        }
		if (!isValidEmail(normalizedEmail)) {
			return res.status(400).json({ error: "Please enter a valid email address" });
		}

		const user = await User.findOne({
			$or: [{ username: normalizedEmail }, { email: normalizedEmail }],
		});

		if (user) {
			return res.status(400).json({ error: "Email already exists" });
		}

		// HASH PASSWORD HERE
		const salt = await bcrypt.genSalt(10);
		const hashedPassword = await bcrypt.hash(password, salt);

		// https://avatar-placeholder.iran.liara.run/

		const boyProfilePic = `https://avatar.iran.liara.run/public/boy?username=${encodeURIComponent(normalizedEmail)}`;
		const girlProfilePic = `https://avatar.iran.liara.run/public/girl?username=${encodeURIComponent(normalizedEmail)}`;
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
			username: normalizedEmail,
			email: normalizedEmail,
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
		const { email, username, password } = req.body;
		const identity = normalizeEmail(email || username);
		const user = await User.findOne({
			$or: [{ username: identity }, { email: identity }],
		});
		const isPasswordCorrect = await bcrypt.compare(password, user?.password || "");

		if (!user || !isPasswordCorrect) {
			return res.status(400).json({ error: "Invalid email or password" });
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

export const googleAuth = (req, res) => {
	const clientId = process.env.GOOGLE_CLIENT_ID;
	if (!clientId) {
		return res.status(503).json({ error: "Google OAuth is not configured" });
	}
	const params = new URLSearchParams({
		client_id: clientId,
		redirect_uri: googleRedirectUri(),
		response_type: "code",
		scope: "openid email profile",
		prompt: "select_account",
	});
	res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
};

export const googleAuthCallback = async (req, res) => {
	try {
		const { code } = req.query;
		const clientId = process.env.GOOGLE_CLIENT_ID;
		const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
		if (!code || !clientId || !clientSecret) {
			return res.redirect("/login?error=google_auth_failed");
		}
		const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: new URLSearchParams({
				code: String(code),
				client_id: clientId,
				client_secret: clientSecret,
				redirect_uri: googleRedirectUri(),
				grant_type: "authorization_code",
			}),
		});
		const tokenData = await tokenResponse.json();
		if (!tokenResponse.ok || !tokenData.access_token) {
			return res.redirect("/login?error=google_auth_failed");
		}
		const userInfoResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
			headers: { Authorization: `Bearer ${tokenData.access_token}` },
		});
		const googleUser = await userInfoResponse.json();
		if (!userInfoResponse.ok || !googleUser.email || googleUser.email_verified !== true) {
			return res.redirect("/login?error=google_auth_failed");
		}
		const email = normalizeEmail(googleUser.email);
		let user = await User.findOne({
			$or: [{ email }, { username: email }, { googleId: googleUser.sub }],
		});
		if (!user) {
			const randomPassword = crypto.randomBytes(32).toString("hex");
			const hashedPassword = await bcrypt.hash(randomPassword, 10);
			user = await User.create({
				fullName: googleUser.name || googleUser.given_name || email.split("@")[0],
				username: email,
				email,
				password: hashedPassword,
				gender: "other",
				profilePic: googleUser.picture || "",
				authProvider: "google",
				googleId: googleUser.sub,
			});
		} else {
			const updates = {};
			if (!user.email) updates.email = email;
			if (!user.googleId) updates.googleId = googleUser.sub;
			if (user.authProvider !== "google") updates.authProvider = "google";
			if (Object.keys(updates).length) {
				await User.updateOne({ _id: user._id }, { $set: updates });
			}
		}
		generateTokenAndSetCookie(user._id, res);
		res.redirect("/");
	} catch (error) {
		console.error("Google OAuth callback error:", error.message);
		res.redirect("/login?error=google_auth_failed");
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

