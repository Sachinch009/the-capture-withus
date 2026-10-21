import crypto from "crypto";

/**
 * Normalizes an Indian phone number to standard 10 digits.
 * Handles formats like:
 * - "+91 98765 43210"
 * - "+91-9876543210"
 * - "919876543210"
 * - "09876543210"
 * - "9876543210"
 * Returns null if the number does not represent a valid 10-digit Indian mobile number.
 */
export function normalizeIndianPhone(phone) {
  if (!phone || typeof phone !== "string") return null;

  // Extract all digit characters
  const digits = phone.replace(/\D/g, "");

  let tenDigits = "";
  if (digits.length === 10) {
    tenDigits = digits;
  } else if (digits.length === 12 && digits.startsWith("91")) {
    tenDigits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    tenDigits = digits.slice(1);
  } else if (digits.length > 10) {
    tenDigits = digits.slice(-10);
  } else {
    return null;
  }

  // Valid Indian mobile numbers begin with 6, 7, 8, or 9
  if (!/^[6-9]\d{9}$/.test(tenDigits)) {
    return null;
  }

  return tenDigits;
}

/**
 * Normalizes email address (trims whitespace, converts to lowercase).
 * Returns empty string if not provided.
 */
export function normalizeEmail(email) {
  if (!email || typeof email !== "string") return "";
  return email.trim().toLowerCase();
}

/**
 * Generates a keyed HMAC-SHA256 hash for identity protection.
 * Protects PII from being stored in plaintext inside rate-limiting tracking records.
 * Supports:
 * - Single factor: getIdentityHash("phone", normalizedPhone) or getIdentityHash("email", normalizedEmail)
 * - Composite (legacy): getIdentityHash(normalizedPhone, normalizedEmail)
 */
export function getIdentityHash(factorOrPhone, valueOrEmail) {
  const secret = process.env.RATE_LIMIT_HMAC_SECRET || process.env.JWT_SECRET || "cwu_secure_identity_hmac_2026";
  if (process.env.NODE_ENV === "production" && !process.env.RATE_LIMIT_HMAC_SECRET) {
    console.warn("⚠️ SECURITY WARNING: RATE_LIMIT_HMAC_SECRET is not set in production! Using fallback.");
  }

  let identityPayload = "";
  if (valueOrEmail !== undefined) {
    if (factorOrPhone === "phone" || factorOrPhone === "email") {
      identityPayload = `${factorOrPhone}:${valueOrEmail}`;
    } else {
      identityPayload = `${factorOrPhone}:${valueOrEmail}`;
    }
  } else {
    identityPayload = String(factorOrPhone);
  }

  return crypto.createHmac("sha256", secret).update(identityPayload).digest("hex");
}
