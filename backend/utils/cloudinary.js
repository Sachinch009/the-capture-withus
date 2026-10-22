import { v2 as cloudinary } from "cloudinary";
import path from "path";
import fs from "fs";

/**
 * Strips whitespace and surrounding single/double quotes that can be accidentally added in Render env dashboard.
 */
export function cleanEnv(val) {
  if (!val || typeof val !== "string") return "";
  let clean = val.trim();
  if (
    (clean.startsWith('"') && clean.endsWith('"')) ||
    (clean.startsWith("'") && clean.endsWith("'"))
  ) {
    clean = clean.slice(1, -1).trim();
  }
  return clean;
}

/**
 * Checks if all required Cloudinary environment variables are present.
 */
export function isCloudinaryConfigured() {
  const cloudName = cleanEnv(process.env.CLOUDINARY_CLOUD_NAME);
  const apiKey = cleanEnv(process.env.CLOUDINARY_API_KEY);
  const apiSecret = cleanEnv(process.env.CLOUDINARY_API_SECRET);
  const cloudUrl = cleanEnv(process.env.CLOUDINARY_URL);

  return Boolean((cloudName && apiKey && apiSecret) || cloudUrl);
}

/**
 * Configures Cloudinary SDK.
 */
export function initCloudinary() {
  if (!isCloudinaryConfigured()) {
    return false;
  }

  const cloudName = cleanEnv(process.env.CLOUDINARY_CLOUD_NAME);
  const apiKey = cleanEnv(process.env.CLOUDINARY_API_KEY);
  const apiSecret = cleanEnv(process.env.CLOUDINARY_API_SECRET);
  const cloudUrl = cleanEnv(process.env.CLOUDINARY_URL);

  if (cloudUrl) {
    cloudinary.config({
      cloudinary_url: cloudUrl,
      secure: true,
    });
  } else {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
  }

  return true;
}

/**
 * Tests live connection to Cloudinary using ping API.
 */
export async function verifyCloudinaryConnection() {
  if (!isCloudinaryConfigured()) {
    return {
      configured: false,
      connected: false,
      reason: "Missing Cloudinary environment variables (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)",
    };
  }

  initCloudinary();

  const cloudName = cleanEnv(process.env.CLOUDINARY_CLOUD_NAME);
  const apiKey = cleanEnv(process.env.CLOUDINARY_API_KEY);

  try {
    const res = await cloudinary.api.ping();
    return {
      configured: true,
      connected: true,
      status: res?.status || "ok",
      cloudName: cloudName || "from-url",
    };
  } catch (err) {
    const errorMsg =
      err?.error?.message ||
      err?.message ||
      (typeof err === "object" ? JSON.stringify(err) : String(err));
    console.error("[Cloudinary Diagnostic] Ping failed:", errorMsg);
    return {
      configured: true,
      connected: false,
      error: errorMsg,
      http_code: err?.http_code || err?.error?.http_code,
      cloudNamePreview: cloudName ? `${cloudName.slice(0, 3)}***` : "none",
      apiKeyPreview: apiKey ? `${apiKey.slice(0, 4)}***` : "none",
    };
  }
}

/**
 * Uploads a local file to Cloudinary.
 * @param {string} filePath - Path to local file on disk
 * @param {object} options - Upload options { isVideo, filename }
 * @returns {Promise<object>} Upload result with secure_url, public_id, etc.
 */
export async function uploadToCloudinary(filePath, options = {}) {
  if (!initCloudinary()) {
    throw new Error("Cloudinary credentials are not configured or incomplete.");
  }

  const absolutePath = path.resolve(filePath);
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`File to upload was not found on disk at: ${absolutePath}`);
  }

  const isVideo = Boolean(options.isVideo);
  const resourceType = isVideo ? "video" : "auto";

  const result = await cloudinary.uploader.upload(absolutePath, {
    folder: "cwu",
    resource_type: resourceType,
    use_filename: true,
    unique_filename: true,
  });

  if (!result || !result.secure_url) {
    throw new Error("Cloudinary did not return a secure_url.");
  }

  return {
    secure_url: result.secure_url,
    public_id: result.public_id,
    format: result.format,
    resource_type: result.resource_type,
    bytes: result.bytes,
    width: result.width,
    height: result.height,
  };
}

/**
 * Extracts public_id from a Cloudinary URL.
 * Example: https://res.cloudinary.com/cloud/image/upload/v12345/cwu/photo.jpg -> cwu/photo
 */
export function extractPublicId(url) {
  if (!url || typeof url !== "string") return null;
  const match = url.match(/\/upload\/(?:v\d+\/)?([^\.\?#]+)/);
  return match ? match[1] : null;
}

/**
 * Deletes a file from Cloudinary by URL or public_id.
 */
export async function deleteFromCloudinary(urlOrPublicId, isVideo = false) {
  if (!isCloudinaryConfigured()) return false;
  initCloudinary();

  const publicId = extractPublicId(urlOrPublicId) || urlOrPublicId;
  if (!publicId) return false;

  try {
    const resourceType = isVideo ? "video" : "image";
    const res = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
    return res.result === "ok";
  } catch (err) {
    console.error("Cloudinary deletion error:", err.message);
    return false;
  }
}

export { cloudinary };
