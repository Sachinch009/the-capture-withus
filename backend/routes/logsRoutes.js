import express from "express";
import { getActivityLogs } from "../controllers/logsController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

router.get("/", verifyToken, getActivityLogs);

export default router;
