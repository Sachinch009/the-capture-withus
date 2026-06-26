import Callback from "../models/Callback.js";
import { logActivity } from "../utils/logger.js";
import nodemailer from "nodemailer";

// Input sanitization helper — strips HTML tags and trims whitespace
function sanitize(str) {
  if (typeof str !== "string") return "";
  return str.replace(/<[^>]*>/g, "").trim();
}

// Email notification setup
function createMailTransporter() {
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;

  if (!emailUser || !emailPass) return null;

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });
}

async function sendEmailNotification(callbackData) {
  const transporter = createMailTransporter();
  if (!transporter) return;

  const mailOptions = {
    from: `"The Capture With Us" <${process.env.EMAIL_USER}>`,
    to: process.env.NOTIFY_EMAIL || process.env.EMAIL_USER,
    subject: `New Callback Request — ${callbackData.name} (${callbackData.eventType})`,
    html: `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; background: #0d0d14; color: #f0ede8; padding: 32px; border-radius: 12px;">
        <h2 style="color: #e8a020; margin-top: 0;">New Callback Request</h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tr><td style="padding: 8px 0; color: #8a8aa0;">Name</td><td style="padding: 8px 0; font-weight: 600;">${callbackData.name}</td></tr>
          <tr><td style="padding: 8px 0; color: #8a8aa0;">Phone</td><td style="padding: 8px 0; font-weight: 600;">${callbackData.phone}</td></tr>
          <tr><td style="padding: 8px 0; color: #8a8aa0;">Email</td><td style="padding: 8px 0;">${callbackData.email || "—"}</td></tr>
          <tr><td style="padding: 8px 0; color: #8a8aa0;">Service</td><td style="padding: 8px 0; font-weight: 600; color: #e8a020;">${callbackData.eventType}</td></tr>
          <tr><td style="padding: 8px 0; color: #8a8aa0;">Event Date</td><td style="padding: 8px 0;">${new Date(callbackData.eventStartDate).toLocaleDateString("en-IN")} — ${new Date(callbackData.eventEndDate).toLocaleDateString("en-IN")}</td></tr>
          <tr><td style="padding: 8px 0; color: #8a8aa0;">Location</td><td style="padding: 8px 0;">${callbackData.location}</td></tr>
          <tr><td style="padding: 8px 0; color: #8a8aa0;">Preferred Time</td><td style="padding: 8px 0;">${callbackData.preferredTime || "—"}</td></tr>
          <tr><td style="padding: 8px 0; color: #8a8aa0;">Notes</td><td style="padding: 8px 0;">${callbackData.message || "—"}</td></tr>
        </table>
        <p style="margin-top: 24px; font-size: 12px; color: #8a8aa0;">Submitted at ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Email notification sent successfully.");
  } catch (err) {
    console.error("Email notification failed:", err.message);
  }
}

/**
 * Submit a Callback Request (Public)
 * POST /api/callback
 */
export async function createCallback(req, res) {
  try {
    const name = sanitize(req.body.name);
    const phone = sanitize(req.body.phone);
    const email = sanitize(req.body.email);
    const eventType = sanitize(req.body.eventType);
    const location = sanitize(req.body.location);
    const message = sanitize(req.body.message);
    const preferredTime = sanitize(req.body.preferredTime);
    const { eventStartDate, eventEndDate } = req.body;

    // Validate required fields
    if (!name || !phone || !eventType || !eventStartDate || !eventEndDate || !location) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields (Name, Phone, Service, Dates, and Location).",
      });
    }

    // Validate phone format (Indian numbers)
    const phoneClean = phone.replace(/[\s\-()]/g, "");
    if (!/^(\+91)?[6-9]\d{9}$/.test(phoneClean)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid Indian phone number.",
      });
    }

    // Validate email if provided
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // Validate dates
    const start = new Date(eventStartDate);
    const end = new Date(eventEndDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid dates provided.",
      });
    }

    if (end < start) {
      return res.status(400).json({
        success: false,
        message: "Event end date cannot be earlier than start date.",
      });
    }

    // Create and save request
    const callbackRequest = new Callback({
      name,
      phone: phoneClean,
      email: email || undefined,
      eventType,
      eventStartDate: start,
      eventEndDate: end,
      location,
      message,
      preferredTime,
    });

    await callbackRequest.save();

    // Send email notification (non-blocking)
    sendEmailNotification(callbackRequest);

    return res.status(201).json({
      success: true,
      message: "Thank you for contacting The Capture With Us. Your request has been received successfully, and our team will review your details and get in touch with you shortly.",
      data: callbackRequest,
    });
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
