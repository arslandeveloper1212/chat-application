import express from "express"
import { deleteMessage, downloadVoiceMessage, getMessages, sendMessage } from "../controllers/message.controller.js";
import protectRoute from "../middleware/protectRoute.js";
import fileUpload from "express-fileupload";

const router = express.Router();

router.post("/send/:id", protectRoute, fileUpload({ limits: { fileSize: 25 * 1024 * 1024 }, abortOnLimit: true }), sendMessage)
router.get("/:id", protectRoute, getMessages)
router.get("/download/:id", protectRoute, downloadVoiceMessage)
router.delete("/:id", protectRoute, deleteMessage)

export default router;