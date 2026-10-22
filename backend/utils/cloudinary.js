import { v2 as cloudinary } from "cloudinary";

/**
 * Checks if all required Cloudinary environment variables are present.
 */
export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_CLOUD_NAME.trim() &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_KEY.trim() &&
    process.env.CLOUDINARY_API_SECRET &&
    process.env.CLOUDINARY_API_SECRET.trim()
  );
}

let configured = false;

/**
 * Configures Cloudinary SDK singleton.
 */
export function initCloudinary() {
  if (!isCloudinaryConfigured()) {
    return false;
  }

  if (!configured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME.trim(),
      api_key: process.env.CLOUDINARY_API_KEY.trim(),
      api_secret: process.env.CLOUDINARY_API_SECRET.trim(),
      secure: true,
    });
    configured = true;
  }

  return true;
}

/**
 * Uploads a local file to Cloudinary.
 * @param {string} filePath - Absolute path to local file on disk
 * @param {object} options - Upload options { isVideo, filename }
 * @returns {Promise<object>} Upload result with secure_url, public_id, etc.
 */
export async function uploadToCloudinary(filePath, options = {}) {
  initCloudinary();

  const isVideo = Boolean(options.isVideo);
  const resourceType = isVideo ? "video" : "auto";

  const result = await cloudinary.uploader.upload(filePath, {
    folder: "cwu",
    resource_type: resourceType,
    use_filename: true,
    unique_filename: true,
  });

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
