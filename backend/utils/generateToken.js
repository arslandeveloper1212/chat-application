import jwt from "jsonwebtoken";
import { getCookieOptions } from "./cookieOptions.js";

const generateTokenAndSetCookie = (userId, res) => {
	const token = jwt.sign({ userId:userId }, process.env.JWT_SECRET, {
	
		expiresIn: "15d",
	});
	res.cookie("jwt", token, {
		...getCookieOptions(),
		maxAge: 15 * 24 * 60 * 60 * 1000, // MS
	});
};

export default generateTokenAndSetCookie;