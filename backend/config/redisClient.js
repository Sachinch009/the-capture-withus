import { Redis } from "@upstash/redis";
import { RedisStore } from "rate-limit-redis";

const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

export const isRedisConfigured = Boolean(
  upstashUrl &&
  upstashToken &&
  !upstashUrl.includes("your-database-id") &&
  !upstashToken.includes("your_upstash_rest_token")
);

let redisClient = null;

if (isRedisConfigured) {
  try {
    redisClient = new Redis({
      url: upstashUrl,
      token: upstashToken,
    });
    console.log("✅ Upstash Redis client initialized for shared rate limiting.");
  } catch (err) {
    console.error("❌ Failed to initialize Upstash Redis client:", err.message);
    redisClient = null;
  }
} else {
  if (process.env.NODE_ENV === "production") {
    console.warn(
      "⚠️ SECURITY NOTICE: UPSTASH_REDIS_REST_URL/TOKEN not configured in production. " +
      "Rate limits will operate in-memory and will not be shared across Vercel serverless instances."
    );
  } else {
    console.log("ℹ️ Upstash Redis not configured. Operating with local in-memory rate limiting.");
  }
}

/**
 * Creates an express-rate-limit compatible store.
 * - If Upstash Redis is configured: Returns RedisStore using Upstash REST API.
 *   Fails safely by falling back to in-memory if Upstash encounters a transient network outage.
 * - If not configured: Returns undefined, which defaults to express-rate-limit's built-in MemoryStore.
 *
 * @param {string} prefix - Key prefix for this limiter (e.g., 'cwu:rl:login:')
 * @param {number} windowMs - Window duration in milliseconds
 * @returns {RedisStore | undefined}
 */
export function createRateLimitStore(prefix, windowMs) {
  if (!isRedisConfigured || !redisClient) {
    return undefined; // Default to express-rate-limit built-in MemoryStore
  }

  // In-memory fallback map for transient Redis outages
  const localFallback = new Map();

  return new RedisStore({
    prefix,
    sendCommand: async (...args) => {
      try {
        const response = await redisClient.client.request({ body: args });
        if (response.error) {
          throw new Error(`Upstash error: ${response.error}`);
        }
        return response.result;
      } catch (err) {
        console.error(`[RateLimit Fallback] Upstash Redis request failed: ${err.message}. Enforcing fallback in-memory limit.`);

        // Safe fallback implementation for increment and evaluation
        const [cmd, ...cmdArgs] = args;
        if (cmd.toUpperCase() === "SCRIPT" && cmdArgs[0]?.toUpperCase() === "LOAD") {
          // Return a dummy SHA to satisfy script initialization
          return "fallback_sha_" + prefix.replace(/[^a-zA-Z0-9]/g, "");
        }

        if (cmd.toUpperCase() === "EVALSHA") {
          const key = cmdArgs[2] || "fallback_key";
          const now = Date.now();
          let record = localFallback.get(key);
          if (!record || record.expiresAt <= now) {
            record = { count: 1, expiresAt: now + windowMs };
            localFallback.set(key, record);
            return [1, windowMs];
          }
          record.count++;
          const remaining = Math.max(0, record.expiresAt - now);
          return [record.count, remaining];
        }

        if (cmd.toUpperCase() === "DEL") {
          const key = cmdArgs[0];
          localFallback.delete(key);
          return 1;
        }

        // Return safe default array if format requires it
        return [1, windowMs];
      }
    },
  });
}

export default redisClient;
