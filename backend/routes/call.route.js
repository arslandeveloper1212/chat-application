import express from "express";
import protectRoute from "../middleware/protectRoute.js";
import { createCallToken } from "../controllers/call.controller.js";

const router = express.Router();
router.post("/token", protectRoute, createCallToken);
export default router;
