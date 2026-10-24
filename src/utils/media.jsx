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
 * Injects dynamic Cloudinary transformations (f_auto, q_auto, responsive width, c_limit).
 * Automatically delivers modern WebP/AVIF formats with intelligent compression,
 * saving 70-85% bandwidth without quality loss.
 */
export function optimizeCloudinaryUrl(url, { width = 800, quality = "auto", format = "auto" } = {}) {
  if (!url || typeof url !== "string") return url;

  // Cloudinary image transformation
  if (url.includes("res.cloudinary.com") && url.includes("/image/upload/")) {
    const uploadIndex = url.indexOf("/upload/");
    if (uploadIndex === -1) return url;

    const prefix = url.slice(0, uploadIndex + 8);
    const rest = url.slice(uploadIndex + 8);

    // If already transformed, don't duplicate
    if (/^(?:[a-z]_[^/]+,)*[a-z]_[^/]+\//.test(rest)) {
      return url;
    }

    const transforms = [];
    if (format) transforms.push(`f_${format}`);
    if (quality) transforms.push(`q_${quality}`);
    if (width) transforms.push(`w_${width},c_limit`);

    return `${prefix}${transforms.join(",")}/${rest}`;
  }

  // Unsplash image optimization
  if (url.includes("images.unsplash.com")) {
    try {
      const u = new URL(url);
      if (!u.searchParams.has("auto")) u.searchParams.set("auto", "format");
      if (!u.searchParams.has("fit")) u.searchParams.set("fit", "crop");
      if (!u.searchParams.has("q")) u.searchParams.set("q", "80");
      if (width && !u.searchParams.has("w")) u.searchParams.set("w", String(width));
      return u.toString();
    } catch {
      return url;
    }
  }

  return url;
}

/**
 * Generates responsive srcset for Cloudinary images.
 */
export function getResponsiveSrcSet(url, widths = [400, 800, 1200]) {
  if (!url || typeof url !== "string" || !url.includes("res.cloudinary.com") || !url.includes("/image/upload/")) {
    return undefined;
  }
  return widths
    .map((w) => `${optimizeCloudinaryUrl(url, { width: w })} ${w}w`)
    .join(", ");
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
 * Displays optimized responsive images and deferred lazy-loading videos.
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
  preload = "none", // Prevent greedy video downloading on initial load
  priority = false, // True for hero/LCP images; false for below-the-fold
  loading,
  width = 800,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 800px",
  ...props
}) {
  const [hasError, setHasError] = useState(false);
  const [inView, setInView] = useState(priority);
  const containerRef = useRef(null);

  const resolvedSrc = mediaUrl(src);
  const resolvedFallback = mediaUrl(fallbackSrc);
  const isVid = isVideoUrl(resolvedSrc);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  // Viewport intersection observer for videos and below-the-fold content
  useEffect(() => {
    if (priority || inView) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px 0px" } // Preload 250px before entering viewport
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [priority, inView]);

  if (!resolvedSrc || hasError) {
    if (resolvedFallback) {
      return (
        <img
          src={optimizeCloudinaryUrl(resolvedFallback, { width })}
          alt={alt}
          className={className}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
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

  if (isVid) {
    return (
      <div ref={containerRef} className={className}>
        {inView ? (
          <video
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
            className="w-full h-full object-cover"
            {...props}
          />
        ) : (
          <div className="w-full h-full bg-[#0a0a12] flex items-center justify-center">
            <Video className="w-6 h-6 text-[#e8a020]/40" />
          </div>
        )}
      </div>
    );
  }

  const effectiveLoading = loading || (priority ? "eager" : "lazy");
  const optimizedUrl = optimizeCloudinaryUrl(resolvedSrc, { width });
  const srcSet = getResponsiveSrcSet(resolvedSrc);

  return (
    <img
      ref={containerRef}
      src={optimizedUrl}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      loading={effectiveLoading}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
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
