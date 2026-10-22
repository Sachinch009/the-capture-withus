import Callback from "../models/Callback.js";
import CallbackRateLimit from "../models/CallbackRateLimit.js";
import { normalizeIndianPhone, normalizeEmail, getIdentityHash } from "../utils/identityNormalizer.js";
import { logActivity } from "../utils/logger.js";
import nodemailer from "nodemailer";
import dns from "node:dns";

// Ensure DNS resolution prefers IPv4 to prevent ENETUNREACH on IPv6-disabled cloud containers (e.g. Render)
if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}

// Input sanitization helper — strips HTML tags and trims whitespace
function sanitize(str) {
  if (typeof str !== "string") return "";
  return str.replace(/<[^>]*>/g, "").trim();
}

// Helper to explicitly resolve IPv4 address for SMTP host to prevent Nodemailer
// from dual-stack randomly selecting IPv6 addresses on IPv6-disabled cloud containers (e.g. Render Free)
async function resolveIPv4Host(hostname) {
  try {
    const addresses = await dns.promises.resolve4(hostname);
    if (Array.isArray(addresses) && addresses.length > 0) {
      return addresses[0];
    }
  } catch (err) {
    console.warn(`[SMTP DNS] IPv4 resolution for ${hostname} fallback to hostname:`, err.message);
  }
  return hostname;
}

// Email notification setup
async function createMailTransporter() {
  const emailUser = process.env.EMAIL_USER ? process.env.EMAIL_USER.trim() : "";
  const emailPass = process.env.EMAIL_PASS ? process.env.EMAIL_PASS.replace(/\s+/g, "") : "";

  if (!emailUser || !emailPass) return null;

  const targetHost = await resolveIPv4Host("smtp.gmail.com");

  return nodemailer.createTransport({
    host: targetHost,
    port: 587,
    secure: false, // port 587 uses STARTTLS
    requireTLS: true,
    servername: "smtp.gmail.com",
    tls: {
      servername: "smtp.gmail.com",
    },
    auth: {
      user: emailUser,
      pass: emailPass,
    },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
    family: 4, // Explicitly enforce IPv4 socket
  });
}

async function sendEmailNotification(callbackData) {
  const emailUser = process.env.EMAIL_USER ? process.env.EMAIL_USER.trim() : "";
  const emailPass = process.env.EMAIL_PASS ? process.env.EMAIL_PASS.replace(/\s+/g, "") : "";
  const recipient = (process.env.NOTIFY_EMAIL ? process.env.NOTIFY_EMAIL.trim() : "") || emailUser;
  const resendApiKey = process.env.RESEND_API_KEY ? process.env.RESEND_API_KEY.trim() : "";

  const startDateFormatted = new Date(callbackData.eventStartDate).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const endDateFormatted = new Date(callbackData.eventEndDate).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const mailOptions = {
    from: `"The Capture With Us" <${emailUser || "onboarding@resend.dev"}>`,
    to: recipient,
    subject: `New Callback Request — ${callbackData.name} (${callbackData.eventType})`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #0d0d14; color: #f0ede8; padding: 32px; border-radius: 16px; border: 1px solid rgba(255,255,255,0.08);">
        <div style="border-bottom: 1px solid rgba(232, 160, 32, 0.2); padding-bottom: 16px; margin-bottom: 24px;">
          <h2 style="color: #e8a020; margin: 0; font-size: 22px;">New Callback Request</h2>
          <p style="color: #8a8aa0; margin: 6px 0 0 0; font-size: 13px;">The Capture With Us — Client Lead</p>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 10px 0; color: #8a8aa0; width: 38%;">Name</td><td style="padding: 10px 0; font-weight: 600; color: #f0ede8;">${callbackData.name}</td></tr>
          <tr><td style="padding: 10px 0; color: #8a8aa0;">Phone</td><td style="padding: 10px 0; font-weight: 600; color: #e8a020;"><a href="tel:${callbackData.phone}" style="color: #e8a020; text-decoration: none;">${callbackData.phone}</a></td></tr>
          <tr><td style="padding: 10px 0; color: #8a8aa0;">Email</td><td style="padding: 10px 0; color: #f0ede8;">${callbackData.email || "—"}</td></tr>
          <tr><td style="padding: 10px 0; color: #8a8aa0;">Service</td><td style="padding: 10px 0; font-weight: 600; color: #f0ede8;">${callbackData.eventType}</td></tr>
          <tr><td style="padding: 10px 0; color: #8a8aa0;">Dates</td><td style="padding: 10px 0; color: #f0ede8;">${startDateFormatted} — ${endDateFormatted}</td></tr>
          <tr><td style="padding: 10px 0; color: #8a8aa0;">Location</td><td style="padding: 10px 0; color: #f0ede8;">${callbackData.location}</td></tr>
          <tr><td style="padding: 10px 0; color: #8a8aa0;">Preferred Time</td><td style="padding: 10px 0; color: #f0ede8;">${callbackData.preferredTime || "—"}</td></tr>
          <tr><td style="padding: 10px 0; color: #8a8aa0;">Notes</td><td style="padding: 10px 0; color: #f0ede8;">${callbackData.message || "—"}</td></tr>
        </table>
        <div style="margin-top: 28px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.06); font-size: 12px; color: #8a8aa0;">
          Submitted at ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} (IST)
        </div>
      </div>
    `,
  };

  // Option A: If RESEND_API_KEY is configured, dispatch via HTTPS API (port 443) which operates seamlessly on Render Free
  if (resendApiKey) {
    try {
      const resendFrom = (process.env.RESEND_FROM ? process.env.RESEND_FROM.trim() : "") || "The Capture With Us <onboarding@resend.dev>";
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [recipient],
          subject: mailOptions.subject,
          html: mailOptions.html,
        }),
      });

      const resendData = await resendRes.json();
      if (!resendRes.ok) {
        throw new Error(resendData.message || `Resend HTTP error ${resendRes.status}`);
      }

      console.log(`[Email Notification] Email sent successfully via Resend API to ${recipient} (Message ID: ${resendData.id})`);
      return {
        sent: true,
        messageId: resendData.id,
        recipient,
      };
    } catch (resendErr) {
      console.error(`[Email Notification] Resend API failed: ${resendErr.message}`);
      // Fall through to SMTP if configured
    }
  }

  // Option B: Direct IPv4 SMTP transport (requires port 587 unblocked, e.g. local dev, paid Render tier, or VPS)
  if (!emailUser || !emailPass) {
    console.warn(
      "[Email Notification] Skipped: No email credentials configured. " +
      "On Render Free tier where outbound SMTP ports are blocked, set RESEND_API_KEY in Render environment variables. " +
      "On paid instances, set EMAIL_USER, EMAIL_PASS, and NOTIFY_EMAIL."
    );
    return {
      sent: false,
      reason: "No email credentials configured in server environment.",
    };
  }

  const transporter = await createMailTransporter();
  if (!transporter) {
    return {
      sent: false,
      reason: "Could not initialize mail transporter.",
    };
  }

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email Notification] Email sent successfully to ${recipient} (Message ID: ${info.messageId})`);
    return {
      sent: true,
      messageId: info.messageId,
      recipient,
    };
  } catch (err) {
    console.error(`[Email Notification] Delivery failed: ${err.message}`);
    return {
      sent: false,
      reason: err.message || "SMTP error during delivery.",
    };
  }
}

// Helper to extract YYYY-MM-DD in Asia/Kolkata timezone (standard IST UTC+5:30)
function getISTDateString(d) {
  if (!d) return null;
  const dateObj = typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.trim())
    ? new Date(`${d.trim()}T00:00:00+05:30`)
    : new Date(d);

  if (isNaN(dateObj.getTime())) return null;

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(dateObj);
}

// Helper to check and reserve a slot for a given identity factor hash
async function reserveIdentitySlot(identityHash, now, windowMs, ttlExpiry) {
  const windowStart = new Date(now.getTime() - windowMs);

  // 1. Prune submissions older than 24h at the query level (exact 24-hour eligibility)
  await CallbackRateLimit.updateOne(
    { _id: identityHash },
    { $pull: { submissions: { $lt: windowStart } } }
  );

  // 2. Check existing count
  const record = await CallbackRateLimit.findById(identityHash);
  if (record && record.submissions && record.submissions.length >= 5) {
    const sorted = [...record.submissions].sort((a, b) => a.getTime() - b.getTime());
    const oldest = sorted[0];
    const resetTime = new Date(oldest.getTime() + windowMs);
    const retryMinutes = Math.max(1, Math.ceil((resetTime.getTime() - now.getTime()) / (60 * 1000)));
    const retryHours = Math.ceil(retryMinutes / 60);
    const waitText = retryHours > 1 ? `${retryHours} hours` : `${retryMinutes} minutes`;
    const retryAfterSec = Math.max(1, Math.ceil((resetTime.getTime() - now.getTime()) / 1000));
    return { allowed: false, waitText, retryAfterSec };
  }

  // 3. Atomically reserve slot to guarantee concurrency safety (max 5)
  let reserved = false;
  if (!record) {
    try {
      await CallbackRateLimit.create({
        _id: identityHash,
        submissions: [now],
        expiresAt: ttlExpiry,
      });
      reserved = true;
    } catch (err) {
      if (err.code !== 11000) throw err;
      // Concurrent initial insert handled below
    }
  }

  if (!reserved) {
    const updated = await CallbackRateLimit.findOneAndUpdate(
      {
        _id: identityHash,
        "submissions.4": { $exists: false },
      },
      {
        $push: { submissions: now },
        $set: { expiresAt: ttlExpiry },
      },
      { new: true }
    );

    if (!updated) {
      const recheck = await CallbackRateLimit.findById(identityHash);
      const sorted = [...(recheck?.submissions || [now])].sort((a, b) => a.getTime() - b.getTime());
      const oldest = sorted[0] || now;
      const resetTime = new Date(oldest.getTime() + windowMs);
      const retryMinutes = Math.max(1, Math.ceil((resetTime.getTime() - now.getTime()) / (60 * 1000)));
      const retryHours = Math.ceil(retryMinutes / 60);
      const waitText = retryHours > 1 ? `${retryHours} hours` : `${retryMinutes} minutes`;
      const retryAfterSec = Math.max(1, Math.ceil((resetTime.getTime() - now.getTime()) / 1000));
      return { allowed: false, waitText, retryAfterSec };
    }
  }

  return { allowed: true };
}

async function rollbackIdentitySlot(identityHash, timestamp) {
  if (!identityHash) return;
  await CallbackRateLimit.updateOne(
    { _id: identityHash },
    { $pull: { submissions: timestamp } }
  ).catch(() => {});
}

/**
 * Submit a Callback Request (Public)
 * POST /api/callback
 * Enforces:
 * 1. Field validation & sanitization
 * 2. Identity normalization (Indian phone & email)
 * 3. Rolling 24-hour individual limits: maximum 5 requests per phone AND per email
 * 4. Atomic slot reservation to prevent race conditions
 * 5. Strict timezone-aware validation: no past dates allowed (today & future only)
 * 6. Transparent email dispatch reporting (leads preserved even if email fails)
 */
export async function createCallback(req, res) {
  try {
    const name = sanitize(req.body.name);
    const rawPhone = sanitize(req.body.phone);
    const rawEmail = sanitize(req.body.email);
    const eventType = sanitize(req.body.eventType);
    const location = sanitize(req.body.location);
    const message = sanitize(req.body.message);
    const preferredTime = sanitize(req.body.preferredTime);
    const { eventStartDate, eventEndDate } = req.body;

    // 1. Validate required fields
    if (!name || !rawPhone || !eventType || !eventStartDate || !eventEndDate || !location) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields (Name, Phone, Service, Dates, and Location).",
      });
    }

    // 2. Normalize and validate Indian phone number
    const normalizedPhone = normalizeIndianPhone(rawPhone);
    if (!normalizedPhone) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid Indian phone number.",
      });
    }

    // 3. Normalize and validate email if provided
    const normalizedEmail = normalizeEmail(rawEmail);
    if (rawEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // 4. Validate dates (Timezone: Asia/Kolkata — IST)
    const startISTStr = getISTDateString(eventStartDate);
    const endISTStr = getISTDateString(eventEndDate);
    const todayISTStr = getISTDateString(new Date());

    if (!startISTStr || !endISTStr) {
      return res.status(400).json({
        success: false,
        message: "Invalid dates provided. Please select valid dates.",
      });
    }

    if (startISTStr < todayISTStr) {
      return res.status(400).json({
        success: false,
        message: "Project start date cannot be in the past. Please select today or a future date.",
      });
    }

    if (endISTStr < todayISTStr) {
      return res.status(400).json({
        success: false,
        message: "Project end date cannot be in the past.",
      });
    }

    if (endISTStr < startISTStr) {
      return res.status(400).json({
        success: false,
        message: "Event end date cannot be earlier than start date.",
      });
    }

    const start = typeof eventStartDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(eventStartDate.trim())
      ? new Date(`${eventStartDate.trim()}T00:00:00+05:30`)
      : new Date(eventStartDate);
    const end = typeof eventEndDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(eventEndDate.trim())
      ? new Date(`${eventEndDate.trim()}T00:00:00+05:30`)
      : new Date(eventEndDate);

    // 5. Rolling 24-Hour Individual Identity Rate Limit Check (Phone & Email independently limited)
    const phoneHash = getIdentityHash("phone", normalizedPhone);
    const emailHash = normalizedEmail ? getIdentityHash("email", normalizedEmail) : null;
    const windowMs = 24 * 60 * 60 * 1000;
    const now = new Date();
    const ttlExpiry = new Date(now.getTime() + 26 * 60 * 60 * 1000); // 26h TTL buffer

    // 5a. Check and reserve slot for Phone
    const phoneSlot = await reserveIdentitySlot(phoneHash, now, windowMs, ttlExpiry);
    if (!phoneSlot.allowed) {
      res.setHeader("Retry-After", phoneSlot.retryAfterSec);
      return res.status(429).json({
        success: false,
        message: `Submission limit reached for this phone number (maximum 5 requests per 24 hours). Please try again in approximately ${phoneSlot.waitText}.`,
        retryAfter: phoneSlot.retryAfterSec,
      });
    }

    // 5b. Check and reserve slot for Email (if provided)
    if (emailHash) {
      const emailSlot = await reserveIdentitySlot(emailHash, now, windowMs, ttlExpiry);
      if (!emailSlot.allowed) {
        // Rollback phone reservation
        await rollbackIdentitySlot(phoneHash, now);
        res.setHeader("Retry-After", emailSlot.retryAfterSec);
        return res.status(429).json({
          success: false,
          message: `Submission limit reached for this email address (maximum 5 requests per 24 hours). Please try again in approximately ${emailSlot.waitText}.`,
          retryAfter: emailSlot.retryAfterSec,
        });
      }
    }

    // 6. Persist validated callback request
    try {
      const callbackRequest = new Callback({
        name,
        phone: normalizedPhone,
        email: normalizedEmail || undefined,
        eventType,
        eventStartDate: start,
        eventEndDate: end,
        location,
        message,
        preferredTime,
      });

      await callbackRequest.save();

      // 7. Dispatch email notification with honest status reporting (non-destructive)
      let emailResult = { sent: false, reason: "Notification could not be dispatched." };
      try {
        emailResult = await sendEmailNotification(callbackRequest);
      } catch (emailErr) {
        console.error("[Email Notification] Unexpected dispatch error:", emailErr?.message || emailErr);
        emailResult = { sent: false, reason: emailErr?.message || "Internal email dispatch error." };
      }

      return res.status(201).json({
        success: true,
        message: "Thank you for contacting The Capture With Us. Your request has been received successfully, and our team will review your details and get in touch with you shortly.",
        data: callbackRequest,
        emailNotification: emailResult,
      });
    } catch (saveError) {
      // Rollback reserved submission slots if save failed
      await rollbackIdentitySlot(phoneHash, now);
      if (emailHash) await rollbackIdentitySlot(emailHash, now);
      throw saveError;
    }
  } catch (error) {
    console.error("Error creating callback request:", error);
    return res.status(500).json({
      success: false,
      message: "An internal server error occurred. Please try again later.",
    });
  }
}

/**
 * Get all callback requests (Admin)
 * GET /api/callback
 */
export async function getCallbacks(req, res) {
  try {
    const { status, archived, search } = req.query;
    const filter = {};

    if (status !== undefined) {
      if (typeof status !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid status parameter format.",
        });
      }
      filter.status = status;
    }

    if (archived !== undefined) {
      if (typeof archived !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid archived parameter format.",
        });
      }
      filter.archived = archived === "true";
    }

    if (search !== undefined) {
      if (typeof search !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid search parameter format.",
        });
      }
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const searchRegex = new RegExp(escapedSearch, "i");
      filter.$or = [
        { name: searchRegex },
        { phone: searchRegex },
        { email: searchRegex },
        { location: searchRegex },
        { eventType: searchRegex },
      ];
    }

    const callbacks = await Callback.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: callbacks.length,
      data: callbacks,
    });
  } catch (error) {
    console.error("Get callbacks error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while fetching callback requests.",
    });
  }
}

/**
 * Update callback status
 * PATCH /api/callback/:id/status
 */
export async function updateCallbackStatus(req, res) {
  try {
    const { status } = req.body;
    if (!["New", "Contacted", "Completed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value.",
      });
    }

    const callback = await Callback.findById(req.params.id);
    if (!callback) {
      return res.status(404).json({
        success: false,
        message: "Callback request not found.",
      });
    }

    const oldStatus = callback.status;
    callback.status = status;
    await callback.save();

    await logActivity(
      "Updated Lead Status",
      "Callback",
      req.adminId,
      callback._id,
      `Name: ${callback.name}, Status: ${oldStatus} -> ${status}`
    );

    return res.status(200).json({
      success: true,
      message: "Status updated successfully.",
      data: callback,
    });
  } catch (error) {
    console.error("Update callback status error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while updating status.",
    });
  }
}

/**
 * Toggle callback archive status
 * PATCH /api/callback/:id/archive
 */
export async function archiveCallback(req, res) {
  try {
    const { archived } = req.body;
    if (archived === undefined) {
      return res.status(400).json({
        success: false,
        message: "Archived field (boolean) is required.",
      });
    }

    const callback = await Callback.findById(req.params.id);
    if (!callback) {
      return res.status(404).json({
        success: false,
        message: "Callback request not found.",
      });
    }

    callback.archived = !!archived;
    await callback.save();

    await logActivity(
      archived ? "Archived Lead" : "Unarchived Lead",
      "Callback",
      req.adminId,
      callback._id,
      `Name: ${callback.name}`
    );

    return res.status(200).json({
      success: true,
      message: archived ? "Lead archived successfully." : "Lead unarchived successfully.",
      data: callback,
    });
  } catch (error) {
    console.error("Archive callback error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while archiving callback.",
    });
  }
}

/**
 * Delete a callback request (Hard Delete)
 * DELETE /api/callback/:id
 */
export async function deleteCallback(req, res) {
  try {
    const callback = await Callback.findByIdAndDelete(req.params.id);
    if (!callback) {
      return res.status(404).json({
        success: false,
        message: "Callback request not found.",
      });
    }

    await logActivity(
      "Hard Deleted Lead",
      "Callback",
      req.adminId,
      req.params.id,
      `Name: ${callback.name}`
    );

    return res.status(200).json({
      success: true,
      message: "Callback request deleted successfully.",
    });
  } catch (error) {
    console.error("Delete callback error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while deleting callback request.",
    });
  }
}

/**
 * Update callback notes and quoted amount
 * PATCH /api/callback/:id/notes
 */
export async function updateCallbackNotes(req, res) {
  try {
    const { id } = req.params;
    const { notes, quotedAmount, status } = req.body;

    const callback = await Callback.findById(id);
    if (!callback) {
      return res.status(404).json({
        success: false,
        message: "Callback request not found.",
      });
    }

    if (notes !== undefined) callback.notes = sanitize(notes);
    if (quotedAmount !== undefined) callback.quotedAmount = sanitize(quotedAmount);
    if (status !== undefined) callback.status = sanitize(status);

    await callback.save();
    await logActivity("Updated Callback Notes", "Callback", req.adminId, id, `Lead: ${callback.name}`);

    return res.status(200).json({
      success: true,
      data: callback,
      message: "Client interaction notes updated successfully.",
    });
  } catch (error) {
    console.error("Update callback notes error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while updating notes.",
    });
  }
}
