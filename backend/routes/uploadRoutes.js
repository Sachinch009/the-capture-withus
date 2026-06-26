import express from "express";
import { upload, getFileUrl } from "../utils/storage.js";
import { verifyToken } from "../middleware/auth.js";
import { logActivity } from "../utils/logger.js";
import { exec } from "child_process";
import util from "util";

const execPromise = util.promisify(exec);

const router = express.Router();

async function cropImagePadding(filePath) {
  if (process.platform !== "win32") return;
  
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
    // Keep it short and robust
    const escapedScript = psScript.replace(/"/g, '`"');
    await execPromise(`powershell -Command "${escapedScript}"`);
  } catch (err) {
    console.error("Auto-crop failed:", err);
  }
}

router.post("/", verifyToken, (req, res) => {
  upload.single("image")(req, res, async function (err) {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image file uploaded.",
      });
    }

    const filename = req.file.filename;
    const filePath = req.file.path;

    // Crop padding from uploaded logo/images
    await cropImagePadding(filePath);

    const url = getFileUrl(filename);

    // Optional: log upload activity
    await logActivity("Uploaded Image", "Storage", req.adminId, null, `Filename: ${filename}`);

    return res.status(200).json({
      success: true,
      message: "Image uploaded successfully.",
      data: {
        filename,
        url,
      },
    });
  });
});

export default router;
