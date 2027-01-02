import express from "express"
import { getMessages, sendMessage } from "../controllers/message.controller.js";
import protectRoute from "../middleware/protectRoute.js";
import fileUpload from "express-fileupload";
import { downloadVoiceMessage } from "../controllers/message.controller.js";

const router = express.Router();

router.post("/send/:id", protectRoute, fileUpload({ limits: { fileSize: 10 * 1024 * 1024 }, abortOnLimit: true }), sendMessage)
router.get("/:id", protectRoute, getMessages)
router.get("/download/:id", protectRoute, downloadVoiceMessage)

export default router;