import express from "express";
import {
  createCallback,
  getCallbacks,
  updateCallbackStatus,
  archiveCallback,
  deleteCallback,
  updateCallbackNotes,
} from "../controllers/callbacksController.js";
import { verifyToken } from "../middleware/auth.js";
import { validateObjectId } from "../middleware/validate.js";
import rateLimit from "express-rate-limit";
import { createRateLimitStore } from "../config/redisClient.js";
import { getClientIp } from "../utils/clientIp.js";

const router = express.Router();

// IP-based abuse rate limiter: max 15 requests per IP per 15 minutes (shared across Vercel instances via Upstash Redis)
const callbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  keyGenerator: getClientIp,
  store: createRateLimitStore("cwu:rl:callback:", 15 * 60 * 1000),
  message: {
    success: false,
    message: "Too many requests from this network. Please try again after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Public submit callback route
router.post("/", callbackLimiter, createCallback);

// Protected admin callback routes
router.get("/", verifyToken, getCallbacks);
router.patch("/:id/status", [verifyToken, validateObjectId], updateCallbackStatus);
router.patch("/:id/archive", [verifyToken, validateObjectId], archiveCallback);
router.patch("/:id/notes", [verifyToken, validateObjectId], updateCallbackNotes);
router.delete("/:id", [verifyToken, validateObjectId], deleteCallback);

export default router;
