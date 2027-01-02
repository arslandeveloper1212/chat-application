import express from "express";
import { getMe, googleAuth, googleAuthCallback, login, logout, signup, updateProfile } from "../controllers/auth.controller.js";
import protectRoute from "../middleware/protectRoute.js";
import fileUpload from "express-fileupload";

const router = express.Router();

router.post("/signup", fileUpload({ limits: { fileSize: 5 * 1024 * 1024 }, abortOnLimit: true }), signup)
router.post("/login", login)
router.get("/google", googleAuth)
router.get("/google/callback", googleAuthCallback)
router.post("/logout", logout)
router.get("/me", protectRoute, getMe)
router.patch("/profile", protectRoute, updateProfile)


export default router;