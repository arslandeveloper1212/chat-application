const normalizeBaseUrl = (value) =>
	value?.trim().replace(/\/+$/, "") || "";

export const API_BASE_URL =
	normalizeBaseUrl(process.env.REACT_APP_API_URL) ||
	(process.env.NODE_ENV === "production" ? "" : "http://localhost:5000");

export const apiUrl = (path) =>
	`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
