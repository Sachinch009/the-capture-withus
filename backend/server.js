import dns from "node:dns";
if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";

// Route imports
import authRoutes from "./routes/authRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import servicesRoutes from "./routes/servicesRoutes.js";
import galleryRoutes from "./routes/galleryRoutes.js";
import testimonialsRoutes from "./routes/testimonialsRoutes.js";
import faqsRoutes from "./routes/faqsRoutes.js";
import callbacksRoutes from "./routes/callbacksRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import logsRoutes from "./routes/logsRoutes.js";
import reelsRoutes from "./routes/reelsRoutes.js";
import projectsRoutes from "./routes/projectsRoutes.js";
import caseStudiesRoutes from "./routes/caseStudiesRoutes.js";
import bootstrapRoutes from "./routes/bootstrapRoutes.js";
import { createRateLimitStore } from "./config/redisClient.js";
import { getClientIp } from "./utils/clientIp.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Trust Nginx reverse proxy for secure cookie delivery
app.set("trust proxy", 1);

// Security middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// Cookie parsing for secure JWT authentication
app.use(cookieParser());

// CORS — support production Vercel frontend, custom domain, and local dev
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:5001",
  "https://the-capture-withus.vercel.app",
  ...(process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(",").map((url) => url.trim().replace(/\/+$/, ""))
    : []),
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, "");
      const isAllowed =
        allowedOrigins.includes(cleanOrigin) ||
        /^https:\/\/.*\.vercel\.app$/i.test(cleanOrigin);

      if (isAllowed) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  })
);

app.use(express.json({ limit: "10kb" }));

// Static uploads serving
// Optimized static uploads serving with HTTP Range streaming & aggressive media caching
const staticUploadsMiddleware = express.static(path.join(__dirname, "uploads"), {
  maxAge: "30d",
  immutable: true,
  acceptRanges: true,
  setHeaders: (res, filePath) => {
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    if (/\.(mp4|webm|mov|mkv|m4v|avi)$/i.test(filePath)) {
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    } else {
      res.setHeader("Cache-Control", "public, max-age=86400");
    }
  },
});
app.use("/uploads", staticUploadsMiddleware);
app.use("/api/uploads", staticUploadsMiddleware);

// MongoDB connection
const dbUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/thecapture";
mongoose
  .connect(dbUri, { serverSelectionTimeoutMS: 5000 })
  .then(() => console.log("Connected to MongoDB successfully."))
  .catch((err) => console.error("MongoDB connection error:", err));

// Global API abuse protection limiter — max 300 requests per 15 minutes per IP
const globalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  keyGenerator: getClientIp,
  store: createRateLimitStore("cwu:rl:global:", 15 * 60 * 1000),
  message: {
    success: false,
    message: "Too many requests from this IP. Please try again after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", globalApiLimiter);

// Register routers
app.use("/api/auth", authRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/testimonials", testimonialsRoutes);
app.use("/api/faqs", faqsRoutes);
app.use("/api/callback", callbacksRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/logs", logsRoutes);
app.use("/api/reels", reelsRoutes);
app.use("/api/projects", projectsRoutes);
app.use("/api/case-studies", caseStudiesRoutes);
app.use("/api/bootstrap", bootstrapRoutes);

// Health check
app.get("/api/health", async (req, res) => {
  let cloudinaryStatus = { configured: false, connected: false };
  try {
    const { verifyCloudinaryConnection } = await import("./utils/cloudinary.js");
    cloudinaryStatus = await verifyCloudinaryConnection();
  } catch (e) {
    cloudinaryStatus = { configured: false, connected: false, error: e.message };
  }

  res.json({
    status: "ok",
    uptime: process.uptime(),
    emailConfigured: Boolean(process.env.RESEND_API_KEY || (process.env.EMAIL_USER && process.env.EMAIL_PASS)),
    emailProvider: process.env.RESEND_API_KEY ? "resend-https" : (process.env.EMAIL_USER ? "smtp" : "none"),
    notifyConfigured: Boolean(process.env.NOTIFY_EMAIL || process.env.EMAIL_USER),
    cloudinaryConfigured: cloudinaryStatus.configured,
    cloudinaryConnected: cloudinaryStatus.connected,
    cloudinary: cloudinaryStatus,
  });
});

// 404 Fallback for unmatched API routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API route ${req.method} ${req.originalUrl} not found.`
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "An internal server error occurred.",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
