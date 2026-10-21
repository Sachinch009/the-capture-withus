import "dotenv/config";
import express from "express";
import rateLimit from "express-rate-limit";
import { login, logout, me, getAdmins, createAdmin, deleteAdmin, updateProfile } from "../controllers/authController.js";
import { verifyToken } from "../middleware/auth.js";
import { createRateLimitStore } from "../config/redisClient.js";
import { getClientIp } from "../utils/clientIp.js";

const router = express.Router();

// Production login rate limit: maximum 3 attempts per IP per 15 minutes
const maxLoginAttempts = process.env.LOGIN_RATE_LIMIT_MAX
  ? parseInt(process.env.LOGIN_RATE_LIMIT_MAX, 10)
  : (process.env.NODE_ENV === "production" ? 3 : 100);

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: maxLoginAttempts,
  keyGenerator: getClientIp,
  store: createRateLimitStore("cwu:rl:login:", 15 * 60 * 1000),
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/login", loginLimiter, login);
router.post("/logout", logout);
router.get("/me", verifyToken, me);
router.put("/profile", verifyToken, updateProfile);

// Admin Management
router.get("/admins", verifyToken, getAdmins);
router.post("/admins", verifyToken, createAdmin);
router.delete("/admins/:id", verifyToken, deleteAdmin);

export default router;
