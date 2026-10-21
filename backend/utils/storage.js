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

export function isVideoFile(filename, mimetype = "") {
  if (mimetype) {
    const m = mimetype.toLowerCase();
    if (m.startsWith("video/") || m === "application/quicktime" || m === "application/x-quicktime") {
      return true;
    }
  }
  if (!filename || typeof filename !== "string") return false;
  const clean = filename.split("?")[0].split("#")[0].toLowerCase();
  return /\.(mp4|webm|mov|mkv|m4v|avi|ogv|3gp)$/i.test(clean);
}

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e6);
    let ext = path.extname(file.originalname || "").toLowerCase();
    if (!ext) {
      const mime = (file.mimetype || "").toLowerCase();
      if (mime === "video/quicktime" || mime === "video/mov" || mime === "application/quicktime" || mime === "application/x-quicktime") {
        ext = ".mov";
      } else if (mime === "video/mp4") {
        ext = ".mp4";
      } else if (mime === "video/webm") {
        ext = ".webm";
      } else if (mime === "image/jpeg") {
        ext = ".jpg";
      } else if (mime === "image/png") {
        ext = ".png";
      } else if (mime === "image/webp") {
        ext = ".webp";
      }
    }
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

// File filter — images and videos allowed
function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname || "").toLowerCase();
  const allowedExts = /\.(jpg|jpeg|png|webp|gif|svg|mp4|webm|mov|mkv|m4v|avi|ogv|3gp)$/i;
  const mime = (file.mimetype || "").toLowerCase();
  const isAllowedMime =
    mime.startsWith("image/") ||
    mime.startsWith("video/") ||
    mime === "video/quicktime" ||
    mime === "video/x-quicktime" ||
    mime === "video/mov" ||
    mime === "application/quicktime" ||
    mime === "application/x-quicktime";

  if (allowedExts.test(ext) || isAllowedMime) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Supported media formats: Images (JPG, PNG, WebP, GIF, SVG) and Videos (MP4, WebM, MOV, MKV)."
      ),
      false
    );
  }
}

// Multer instance — max 100MB per file (to comfortably support high-def short clips/reels and 4K photos)
export const upload = multer({
  storage: diskStorage,
  fileFilter,
  limits: { fileSize: 100 * 1024 * 1024 },
});

/**
 * Get the public URL for an uploaded file.
 */
export function getFileUrl(filename) {
  if (!filename) return "";
  if (filename.startsWith("http://") || filename.startsWith("https://")) {
    return filename;
  }
  return `/uploads/${filename}`;
}

/**
 * Delete an uploaded file from storage safely.
 * Checks whether the file is still referenced in any MongoDB collection
 * before removing it from disk.
 */
export async function deleteFile(filename) {
  if (!filename || filename.startsWith("http://") || filename.startsWith("https://")) {
    return; // External URLs — nothing to delete locally
  }
  const baseName = path.basename(filename);
  const filePath = path.join(UPLOAD_DIR, baseName);
  if (!fs.existsSync(filePath)) {
    return;
  }

  // Safe reference check across database
  try {
    const mongoose = (await import("mongoose")).default;
    if (mongoose.connection && mongoose.connection.readyState === 1 && mongoose.connection.db) {
      const db = mongoose.connection.db;
      const regex = new RegExp(baseName, "i");
      const collections = [
        "projects",
        "casestudies",
        "services",
        "galleries",
        "reels",
        "testimonials",
        "settings",
      ];
      for (const colName of collections) {
        const count = await db.collection(colName).countDocuments({
          $or: [
            { image: regex },
            { thumbnail: regex },
            { "hero.image1": regex },
            { "hero.image2": regex },
            { "hero.image3": regex },
            { "business.logo": regex },
            { "business.favicon": regex },
            { "featuredCoverage.image": regex },
          ],
        });
        if (count > 0) {
          // Still in use elsewhere — preserve the file
          return;
        }
      }
    }
  } catch (err) {
    console.warn("Reference check error during deleteFile:", err);
  }

  // Not referenced anywhere else — delete from disk
  try {
    fs.unlinkSync(filePath);
  } catch (err) {
    console.error("Failed to delete file from disk:", err);
  }
}
