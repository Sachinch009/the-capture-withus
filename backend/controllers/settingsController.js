import Setting from "../models/Setting.js";
import { logActivity } from "../utils/logger.js";

/**
 * Get system settings
 * GET /api/settings
 */
export async function getSettings(req, res) {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      // Fallback in case seed didn't run, create a default
      settings = await Setting.create({});
    }
    return res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    console.error("Get settings error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while fetching settings.",
    });
  }
}

/**
 * Update system settings
 * PUT /api/settings
 */
export async function updateSettings(req, res) {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = new Setting();
    }

    // Merge request body into settings
    const fields = ["business", "contact", "social", "seo", "hero", "footer", "cta"];
    
    // Validate social links if present
    if (req.body.social) {
      if (typeof req.body.social !== "object" || Array.isArray(req.body.social)) {
        return res.status(400).json({
          success: false,
          message: "Invalid format for social links data.",
        });
      }
      for (const [key, value] of Object.entries(req.body.social)) {
        if (value && typeof value === "string" && value.trim() !== "") {
          try {
            const url = new URL(value);
            if (!["http:", "https:"].includes(url.protocol)) {
              return res.status(400).json({
                success: false,
                message: `Invalid protocol for social link ${key}. Only http:// and https:// are allowed.`,
              });
            }
          } catch (err) {
            return res.status(400).json({
              success: false,
              message: `Invalid URL format for social link ${key}.`,
            });
          }
        } else if (value !== undefined && typeof value !== "string") {
          return res.status(400).json({
            success: false,
            message: `Social link ${key} must be a string value.`,
          });
        }
      }
    }

    for (const field of fields) {
      if (req.body[field]) {
        settings[field] = { ...settings[field], ...req.body[field] };
      }
    }

    if (req.body.marquee) {
      settings.marquee = req.body.marquee;
    }

    if (req.body.featuredCoverage) {
      settings.featuredCoverage = req.body.featuredCoverage;
    }

    if (req.body.whyChooseUs) {
      settings.whyChooseUs = req.body.whyChooseUs;
    }

    await settings.save();

    // Log this action
    await logActivity("Updated Settings", "Setting", req.adminId, settings._id);

    return res.status(200).json({
      success: true,
      message: "Settings updated successfully.",
      data: settings,
    });
  } catch (error) {
    console.error("Update settings error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while updating settings.",
    });
  }
}
