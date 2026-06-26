import express from "express";
import rateLimit from "express-rate-limit";
import { login, logout, me, getAdmins, createAdmin, deleteAdmin, updateProfile } from "../controllers/authController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// Login rate limiter: max 5 requests per 15 minutes per IP in production (100 in dev/test)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === "production" ? 5 : 100,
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
