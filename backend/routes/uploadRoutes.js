import express from "express";
import rateLimit from "express-rate-limit";
import { upload, getFileUrl, isVideoFile, deleteFile } from "../utils/storage.js";
import { isCloudinaryConfigured, uploadToCloudinary, deleteFromCloudinary, extractPublicId } from "../utils/cloudinary.js";
import { verifyToken } from "../middleware/auth.js";
import { logActivity } from "../utils/logger.js";
import { exec } from "child_process";
import path from "path";
import fs from "fs";
import util from "util";
import { createRateLimitStore } from "../config/redisClient.js";
import { getClientIp } from "../utils/clientIp.js";

const execPromise = util.promisify(exec);

const router = express.Router();
// Upload abuse protection limiter — max 40 uploads/deletions per 15 minutes per IP (shared across instances)
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  keyGenerator: getClientIp,
  store: createRateLimitStore("cwu:rl:upload:", 15 * 60 * 1000),
  message: {
    success: false,
    message: "Upload rate limit reached. Please wait before uploading more files.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(uploadLimiter);

async function cropImagePadding(filePath) {
  if (process.platform !== "win32") return;
  
  // Only crop raster images, never videos or SVGs
  const ext = path.extname(filePath).toLowerCase();
  if (![".jpg", ".jpeg", ".png", ".webp"].includes(ext)) {
    return;
  }
  
  const psScript = `
Add-Type -AssemblyName System.Drawing
$filePath = "${filePath.replace(/\\/g, '\\\\')}"
if (Test-Path $filePath) {
    try {
        $bmp = New-Object System.Drawing.Bitmap($filePath)
        $minX = $bmp.Width
        $minY = $bmp.Height
        $maxX = 0
        $maxY = 0
        $hasContent = $false
        for ($y = 0; $y -lt $bmp.Height; $y++) {
            for ($x = 0; $x -lt $bmp.Width; $x++) {
                $pixel = $bmp.GetPixel($x, $y)
                if ($pixel.A -gt 5) {
                    if ($x -lt $minX) { $minX = $x }
                    if ($x -gt $maxX) { $maxX = $x }
                    if ($y -lt $minY) { $minY = $y }
                    if ($y -gt $maxY) { $maxY = $y }
                    $hasContent = $true
                }
            }
        }
        if ($hasContent) {
            $padding = 4
            $minX = [Math]::Max(0, $minX - $padding)
            $minY = [Math]::Max(0, $minY - $padding)
            $maxX = [Math]::Min($bmp.Width - 1, $maxX + $padding)
            $maxY = [Math]::Min($bmp.Height - 1, $maxY + $padding)
            $cropWidth = $maxX - $minX + 1
            $cropHeight = $maxY - $minY + 1
            if ($cropWidth -lt $bmp.Width -or $cropHeight -lt $bmp.Height) {
                $croppedBmp = New-Object System.Drawing.Bitmap($cropWidth, $cropHeight)
                $g = [System.Drawing.Graphics]::FromImage($croppedBmp)
                $destRect = New-Object System.Drawing.Rectangle(0, 0, $cropWidth, $cropHeight)
                $srcRect = New-Object System.Drawing.Rectangle($minX, $minY, $cropWidth, $cropHeight)
                $g.DrawImage($bmp, $destRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
                $g.Dispose()
                $bmp.Dispose()
                $tempPath = $filePath + ".tmp"
                $croppedBmp.Save($tempPath, [System.Drawing.Imaging.ImageFormat]::Png)
                $croppedBmp.Dispose()
                Remove-Item $filePath -Force
                Rename-Item $tempPath $filePath -Force
            } else {
                $bmp.Dispose()
            }
        } else {
            $bmp.Dispose()
        }
    } catch {
        if ($bmp) { $bmp.Dispose() }
    }
}
  `.trim();

  try {
    const escapedScript = psScript.replace(/"/g, '`"');
    await execPromise(`powershell -Command "${escapedScript}"`);
  } catch (err) {
    console.error("Auto-crop failed:", err);
  }
}

// Universal media upload route — accepts either images or videos via any field name
router.post("/", verifyToken, (req, res) => {
  upload.any()(req, res, async function (err) {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    const file = req.files && req.files.length > 0 ? req.files[0] : null;

    if (!file) {
      return res.status(400).json({
        success: false,
        message: "No media file uploaded. Please select an image or video.",
      });
    }

    const filename = file.filename;
    const filePath = file.path;
    const isVideo = isVideoFile(filename, file.mimetype);

    // Only auto-crop small transparent logos/icons, never large photographs or videos
    if (!isVideo && file.size < 250 * 1024 && [".png", ".webp"].includes(path.extname(filename).toLowerCase())) {
      await cropImagePadding(filePath);
    }

    let url = getFileUrl(filename);
    let publicId = null;
    let storage = "local";

    // Route uploads through Cloudinary when configured
    if (isCloudinaryConfigured()) {
      try {
        const cloudResult = await uploadToCloudinary(filePath, { isVideo, filename });
        url = cloudResult.secure_url;
        publicId = cloudResult.public_id;
        storage = "cloudinary";

        // Remove temporary local file from container disk
        try {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        } catch (cleanupErr) {
          console.warn("Failed to delete temp file after Cloudinary upload:", cleanupErr.message);
        }
      } catch (cloudErr) {
        console.error("Cloudinary upload failed:", cloudErr.message || cloudErr);
        // Do NOT silently fall back to local disk when Cloudinary is configured!
        // Render ephemeral disks will lose files on restart.
        return res.status(502).json({
          success: false,
          message: `Cloudinary upload failed: ${cloudErr.message || "Unknown error"}. Check Cloudinary credentials in Render.`,
          error: cloudErr.message || String(cloudErr),
        });
      }
    }

    // Log upload activity
    await logActivity(
      isVideo ? "Uploaded Video" : "Uploaded Image",
      "Storage",
      req.adminId,
      null,
      `Filename: ${filename} (${isVideo ? "video" : "image"}) via ${storage}`
    );

    return res.status(200).json({
      success: true,
      message: `${isVideo ? "Video" : "Image"} uploaded successfully.`,
      data: {
        filename,
        url,
        publicId,
        storage,
        isVideo,
        mimetype: file.mimetype,
        size: file.size,
      },
    });
  });
});

// Safe media deletion with reference checks across all collections
router.post("/delete", verifyToken, async (req, res) => {
  try {
    const { url, filename } = req.body;
    const targetUrl = url || (filename ? getFileUrl(filename) : null);
    const targetFilename = filename || (url ? path.basename(url) : null);

    if (!targetUrl && !targetFilename) {
      return res.status(400).json({
        success: false,
        message: "Filename or URL is required for media deletion.",
      });
    }

    let unlinked = false;

    // 1. If target is in Cloudinary, delete from Cloudinary
    if (isCloudinaryConfigured() && targetUrl && targetUrl.includes("res.cloudinary.com")) {
      const publicId = extractPublicId(targetUrl);
      if (publicId) {
        const isVideo = isVideoFile(targetUrl);
        unlinked = await deleteFromCloudinary(publicId, isVideo);
      }
    } else if (targetFilename) {
      // 2. Safe local storage deletion with reference checks
      unlinked = await deleteFile(targetFilename);
    }

    await logActivity(
      "Deleted Media",
      "Storage",
      req.adminId,
      null,
      `Target: ${targetUrl || targetFilename} (Deleted: ${unlinked})`
    );

    return res.status(200).json({
      success: true,
      message: unlinked
        ? "Media file deleted safely."
        : "Media file was not deleted because it is still referenced by other items or did not exist.",
      unlinked,
    });
  } catch (err) {
    console.error("Media delete error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error deleting media.",
    });
  }
});

export default router;
