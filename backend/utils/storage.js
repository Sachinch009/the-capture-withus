import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Upload directory
const UPLOAD_DIR = path.join(__dirname, "..", "uploads");

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// 
// Current: Local disk storage
// Future: Replace with Cloudinary/S3 — only this file changes

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e6);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

// File filter — images only
function fileFilter(req, file, cb) {
  const allowed = /\.(jpg|jpeg|png|webp|gif|svg)$/i;
  if (allowed.test(path.extname(file.originalname))) {
    cb(null, true);
  } else {
    cb(new Error("Only image files (jpg, jpeg, png, webp, gif, svg) are allowed."), false);
  }
}

// Multer instance — max 5MB per file
export const upload = multer({
  storage: diskStorage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

/**
 * Get the public URL for an uploaded file.
 * Current: local path. Future: Cloudinary URL.
 */
export function getFileUrl(filename) {
  if (!filename) return "";
  // If it's already a full URL (http/https), return as-is
  if (filename.startsWith("http://") || filename.startsWith("https://")) {
    return filename;
  }
  return `/uploads/${filename}`;
}

/**
 * Delete an uploaded file from storage.
 * Current: local disk. Future: Cloudinary delete.
 */
export function deleteFile(filename) {
  if (!filename || filename.startsWith("http://") || filename.startsWith("https://")) {
    return; // External URLs — nothing to delete locally
  }
  const filePath = path.join(UPLOAD_DIR, filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}
