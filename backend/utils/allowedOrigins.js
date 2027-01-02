const normalizeOrigin = (origin) =>
    origin.trim().replace(/\/+$/, "");

export const getAllowedOrigins = () => {
    const configuredOrigins = (process.env.CORS_ORIGINS || "")
        .split(",")
        .map(normalizeOrigin)
        .filter(Boolean);

    return new Set([
        "http://localhost:3000",
        "http://localhost:3001",
        "https://chat-application-2.skyhost.tech",
        ...configuredOrigins,
    ]);
};
