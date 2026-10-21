import mongoose from "mongoose";

/**
 * Dedicated Abuse-Prevention Rate Limit Tracking Model
 * Optimized for MongoDB Atlas Free Tier:
 * - Stores ONLY a 64-character keyed HMAC hash as _id (zero plaintext PII)
 * - Stores an array of up to 5 submission timestamps per rolling 24h window
 * - Employs a TTL index on 'expiresAt' so inactive records auto-expire without filling 512MB limit
 */
const callbackRateLimitSchema = new mongoose.Schema(
  {
    _id: {
      type: String, // Keyed HMAC-SHA256 hex string
      required: true,
    },
    submissions: {
      type: [Date],
      default: [],
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // MongoDB TTL Index: background eviction
    },
  },
  {
    _id: false,
    versionKey: false,
    timestamps: true,
  }
);

// Note: _id is automatically indexed by MongoDB (_id_).
// TTL background eviction uses expiresAt_1. Redundant compound index removed to save Atlas RAM.

const CallbackRateLimit = mongoose.model("CallbackRateLimit", callbackRateLimitSchema);

export default CallbackRateLimit;
