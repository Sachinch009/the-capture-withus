import net from "net";
import { ipKeyGenerator } from "express-rate-limit";

/**
 * Safely extracts and normalizes the client IP address.
 * Works with Express's `trust proxy: 1` setting behind Vercel / Nginx reverse proxies.
 *
 * Security:
 * - Express `req.ip` is populated based on `app.set("trust proxy", 1)`, which trusts
 *   only the immediate upstream reverse proxy (e.g., Vercel Edge).
 * - Strips IPv4-mapped IPv6 prefixes (e.g. `::ffff:127.0.0.1` -> `127.0.0.1`).
 * - Normalizes localhost loopback `::1` -> `127.0.0.1`.
 * - Applies standard IPv6 subnet masking via express-rate-limit's `ipKeyGenerator`
 *   to prevent attackers from rotating low-order bits within an IPv6 subnet.
 */
export function getClientIp(req) {
  let ip = req.ip || req.connection?.remoteAddress || req.socket?.remoteAddress || "";

  // Strip IPv4-mapped IPv6 prefix (e.g., ::ffff:192.168.1.1)
  if (ip.startsWith("::ffff:")) {
    ip = ip.slice(7);
  }

  // Handle localhost IPv6 loopback
  if (ip === "::1") {
    ip = "127.0.0.1";
  }

  // Validate that the result is a legitimate IP format and apply subnet masking
  if (net.isIP(ip)) {
    return ipKeyGenerator(ip);
  }

  // Fallback if IP cannot be validated
  return "unknown-ip";
}
