import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import cookieParser from "cookie-parser";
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

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Trust Nginx reverse proxy for secure cookie delivery
app.set("trust proxy", 1);

// Security middleware
app.use(helmet());

// Cookie parsing for secure JWT authentication
app.use(cookieParser());

// CORS — restrict to frontend origin in production
const allowedOrigin = process.env.FRONTEND_URL || "http://localhost:5173";
app.use(cors({
  origin: allowedOrigin,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  credentials: true,
}));

app.use(express.json({ limit: "10kb" }));

// Static uploads serving
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// MongoDB connection
const dbUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/thecapture";
mongoose
  .connect(dbUri)
  .then(() => console.log("Connected to MongoDB successfully."))
  .catch((err) => console.error("MongoDB connection error:", err));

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

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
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
