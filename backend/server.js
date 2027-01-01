import express from "express";
import dotenv  from "dotenv";
import cors from 'cors';
import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js";
import userRoutes from "./routes/user.route.js";

import connectToMongoDB from "./db/connectToMongoDB.js";
import cookieParser from "cookie-parser";
import http from "http";
import { initSocket } from "./socket/socket.js";
import callRoutes from "./routes/call.route.js";
import path from "path";
import { fileURLToPath } from "url";
const app = express();

dotenv.config();

const port = process.env.PORT || 5000; 
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendBuildPath = path.resolve(__dirname, "../frontend/build");

const isChatBackendRunning = async () => {
	try {
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), 1500);
		const response = await fetch(`http://localhost:${port}/health`, {
			signal: controller.signal,
		});
		clearTimeout(timeout);
		const body = await response.text();
		return response.status === 200 && body === "working on port...";
	} catch {
		return false;
	}
};

if (await isChatBackendRunning()) {
	console.log(`Chat backend is already running on port ${port}`);
	process.exit(0);
}

await connectToMongoDB();

app.use(express.json());
app.use(cookieParser());
const allowedOrigins = new Set([
	"http://localhost:3000",
	"http://localhost:3001",
	...((process.env.CORS_ORIGINS || "").split(",").map((origin) => origin.trim()).filter(Boolean)),
]);
const corsOptions = {
    origin: (origin, callback) => {
		if (!origin || allowedOrigins.has(origin)) return callback(null, true);
		return callback(new Error("Origin is not allowed by CORS"));
	},
    credentials: true, // Allow credentials
};
app.use(cors(corsOptions))

app.get("/health", (req,res)=>{
    res.send("working on port...");
})


app.use("/api/auth", authRoutes);
app.use("/api/messages" , messageRoutes);
app.use("/api/users", userRoutes);
app.use("/api/calls", callRoutes);

app.use(express.static(frontendBuildPath));
app.get("*", (req, res) => {
	res.sendFile(path.join(frontendBuildPath, "index.html"));
});

const httpServer = http.createServer(app);
initSocket(httpServer);

httpServer.on("error", (error) => {
	if (error.code === "EADDRINUSE") {
		console.error(`Port ${port} is already in use by another process`);
		process.exit(1);
	}
	throw error;
});

httpServer.listen(port, "0.0.0.0", () => {
	console.log(`Server Running on port ${port}`);
});