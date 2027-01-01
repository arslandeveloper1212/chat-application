const getSameSite = () => {
	const value = process.env.COOKIE_SAME_SITE?.trim().toLowerCase();
	return ["lax", "strict", "none"].includes(value) ? value : "strict";
};

export const getCookieOptions = () => {
	const sameSite = getSameSite();
	return {
		httpOnly: true,
		path: "/",
		sameSite,
		secure: sameSite === "none" || process.env.NODE_ENV !== "development",
	};
};

export const getCookieClearOptions = () => getCookieOptions();
