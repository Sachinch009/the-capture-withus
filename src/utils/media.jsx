import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { Video, Image as ImageIcon } from "lucide-react";
import { mediaUrl } from "./api.js";

/**
 * Detect whether a URL, filename, or file represents a video.
 */
export function isVideoUrl(url) {
  if (!url || typeof url !== "string") return false;
  const clean = url.split("?")[0].split("#")[0].toLowerCase();
  return /\.(mp4|webm|mov|mkv|m4v|ogg|ogv|avi|3gp)$/i.test(clean) || url.startsWith("data:video/");
}

/**
 * Robust media file validator supporting images & videos (case-insensitive extensions and MIME types).
 */
export function isMediaFile(file) {
  if (!file) return { valid: false, isVideo: false, isImage: false };

  const mime = (file.type || "").toLowerCase();
  const name = (file.name || "").toLowerCase();
  const extMatch = name.match(/\.([a-z0-9]+)$/i);
  const ext = extMatch ? extMatch[1] : "";

  const videoExts = ["mp4", "webm", "mov", "mkv", "m4v", "avi", "ogg", "ogv", "3gp"];
  const imageExts = ["jpg", "jpeg", "png", "webp", "gif", "svg", "avif", "bmp", "ico"];

  const isVideoMime =
    mime.startsWith("video/") ||
    mime === "video/quicktime" ||
    mime === "video/x-quicktime" ||
    mime === "video/mov" ||
    mime === "application/quicktime" ||
    mime === "application/x-quicktime";

  const isImageMime = mime.startsWith("image/");

  const isVideo = isVideoMime || videoExts.includes(ext);
  const isImage = isImageMime || imageExts.includes(ext);

  return {
    valid: isVideo || isImage,
    isVideo,
    isImage,
    ext,
    mime,
  };
}

/**
 * Universal Media Renderer component.
 * Displays videos with muted inline looping playback, and images as responsive images.
 */
export function MediaRenderer({
  src,
  alt = "Media",
  className = "w-full h-full object-cover",
  fallbackSrc = "",
  autoPlay = true,
  loop = true,
  muted = true,
  playsInline = true,
  controls = false,
  preload = "auto",
  ...props
}) {
  const [hasError, setHasError] = useState(false);
  const videoRef = useRef(null);

  const resolvedSrc = mediaUrl(src);
  const resolvedFallback = mediaUrl(fallbackSrc);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Explicitly set DOM muted properties (bypasses browser audio-clock sync stutter)
    video.defaultMuted = true;
    video.muted = true;

    // Seamless smooth loop: reset right before the native frame flush freeze
    const handleTimeUpdate = () => {
      if (loop && video.duration > 0.5 && video.currentTime >= video.duration - 0.08) {
        video.currentTime = 0;
        video.play().catch(() => {});
      }
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
    };
  }, [resolvedSrc, loop]);

  if (!resolvedSrc || hasError) {
    if (resolvedFallback) {
      return (
        <img
          src={resolvedFallback}
          alt={alt}
          className={className}
          loading="lazy"
          onError={() => setHasError(true)}
          {...props}
        />
      );
    }
    return (
      <div className={`${className} flex items-center justify-center bg-[#07070c] text-[#8a8aa0]`}>
        <ImageIcon className="w-6 h-6 opacity-40" />
      </div>
    );
  }

  const isVid = isVideoUrl(resolvedSrc);

  if (isVid) {
    return (
      <video
        ref={videoRef}
        src={resolvedSrc}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        playsInline={playsInline}
        webkit-playsinline="true"
        preload={preload}
        disablePictureInPicture
        disableRemotePlayback
        controls={controls}
        onError={() => setHasError(true)}
        className={className}
        {...props}
      />
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
      {...props}
    />
  );
}

/**
 * Universal media upload helper function.
 * Validates file type (images or videos) and size (<100MB video, <15MB image).
 */
export async function uploadMedia(file) {
  if (!file) throw new Error("No file selected.");

  const { valid, isVideo } = isMediaFile(file);

  if (!valid) {
    throw new Error("Only image and video files are allowed (JPG, PNG, WebP, MP4, WebM, MOV).");
  }

  // Size limit: 100MB for video, 15MB for image
  const maxSize = isVideo ? 100 * 1024 * 1024 : 15 * 1024 * 1024;
  if (file.size > maxSize) {
    throw new Error(`File too large! Maximum allowed is ${isVideo ? "100 MB for videos" : "15 MB for images"}.`);
  }

  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  const result = await res.json();
  if (!res.ok || !result.success) {
    throw new Error(result.message || "Upload failed.");
  }

  return { ...result.data, success: true };
}
