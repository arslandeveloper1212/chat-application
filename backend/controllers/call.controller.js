import { AccessToken } from "livekit-server-sdk";

export const createCallToken = async (req, res) => {
	try {
		const { roomName } = req.body;
		if (!roomName || typeof roomName !== "string") {
			return res.status(400).json({ error: "roomName is required" });
		}
		const apiKey = process.env.LIVEKIT_API_KEY;
		const apiSecret = process.env.LIVEKIT_API_SECRET;
		if (!apiKey || !apiSecret) {
			return res.status(503).json({ error: "LiveKit is not configured" });
		}
		const token = new AccessToken(apiKey, apiSecret, {
			identity: req.user._id.toString(),
			name: req.user.fullName,
			metadata: JSON.stringify({ profilePic: req.user.profilePic || "" }),
		});
		token.addGrant({
			roomJoin: true,
			room: roomName,
			canPublish: true,
			canSubscribe: true,
			canPublishData: true,
		});
		res.status(200).json({ token: await token.toJwt(), roomName });
	} catch (error) {
		res.status(500).json({ error: "Unable to create call token" });
	}
};
