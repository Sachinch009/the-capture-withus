import express from "express";
import {
  createCallback,
  getCallbacks,
  updateCallbackStatus,
  archiveCallback,
  deleteCallback,
} from "../controllers/callbacksController.js";
import { verifyToken } from "../middleware/auth.js";
import { validateObjectId } from "../middleware/validate.js";
import rateLimit from "express-rate-limit";

const router = express.Router();

// Rate limiting — max 10 callback submissions per IP per 15 minutes
const callbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: "Too many requests from this IP. Please try again after 15 minutes.",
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
router.delete("/:id", [verifyToken, validateObjectId], deleteCallback);

export default router;
