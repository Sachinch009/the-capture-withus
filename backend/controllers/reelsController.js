import Reel from "../models/Reel.js";
import { logActivity } from "../utils/logger.js";
import { deleteFile } from "../utils/storage.js";

/**
 * Get reels
 * GET /api/reels
 */
export async function getReels(req, res) {
  try {
    const { activeOnly } = req.query;
    const filter = {};

    if (activeOnly !== undefined) {
      if (typeof activeOnly !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid activeOnly parameter format.",
        });
      }
      if (activeOnly === "true") {
        filter.active = true;
      }
    }

    const reels = await Reel.find(filter).sort({ order: 1 });

    return res.status(200).json({
      success: true,
      data: reels,
    });
  } catch (error) {
    console.error("Get reels error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while fetching reels.",
    });
  }
}

/**
 * Create a reel
 * POST /api/reels
 */
export async function createReel(req, res) {
  try {
    const { thumbnail, reelUrl, active } = req.body;

    if (!thumbnail || !reelUrl) {
      return res.status(400).json({
        success: false,
        message: "Thumbnail and Instagram Reel URL are required.",
      });
    }

    // Enforce maximum limit of 3 reels
    const count = await Reel.countDocuments();
    if (count >= 3) {
      return res.status(400).json({
        success: false,
        message: "Maximum of 3 reels allowed.",
      });
    }

    // Get max order to append at the end
    const lastReel = await Reel.findOne().sort({ order: -1 });
    const order = lastReel ? lastReel.order + 1 : 0;

    const reel = await Reel.create({
      thumbnail,
      reelUrl,
      active: active !== undefined ? !!active : true,
      order,
    });

    await logActivity(
      "Created Reel",
      "Reel",
      req.adminId,
      reel._id,
      `URL: ${reelUrl}`
    );

    return res.status(201).json({
      success: true,
      message: "Reel created successfully.",
      data: reel,
    });
  } catch (error) {
    console.error("Create reel error:", error);
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    return res.status(500).json({
      success: false,
      message: "An error occurred while creating the reel.",
    });
  }
}

/**
 * Update a reel
 * PUT /api/reels/:id
 */
export async function updateReel(req, res) {
  try {
    const { thumbnail, reelUrl, active, order } = req.body;
    const reel = await Reel.findById(req.params.id);

    if (!reel) {
      return res.status(404).json({
        success: false,
        message: "Reel not found.",
      });
    }

    if (thumbnail !== undefined) reel.thumbnail = thumbnail;
    if (reelUrl !== undefined) reel.reelUrl = reelUrl;
    if (active !== undefined) reel.active = !!active;
    if (order !== undefined) reel.order = order;

    await reel.save();

    await logActivity(
      "Updated Reel",
      "Reel",
      req.adminId,
      reel._id,
      `URL: ${reel.reelUrl}`
    );

    return res.status(200).json({
      success: true,
      message: "Reel updated successfully.",
      data: reel,
    });
  } catch (error) {
    console.error("Update reel error:", error);
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    return res.status(500).json({
      success: false,
      message: "An error occurred while updating the reel.",
    });
  }
}

/**
 * Delete a reel
 * DELETE /api/reels/:id
 */
export async function deleteReel(req, res) {
  try {
    const reel = await Reel.findByIdAndDelete(req.params.id);

    if (!reel) {
      return res.status(404).json({
        success: false,
        message: "Reel not found.",
      });
    }

    // Clean up physical file on disk
    if (reel.thumbnail) {
      const filename = reel.thumbnail.startsWith("/uploads/") ? reel.thumbnail.replace("/uploads/", "") : reel.thumbnail;
      deleteFile(filename);
    }

    await logActivity(
      "Deleted Reel",
      "Reel",
      req.adminId,
      req.params.id,
      `URL: ${reel.reelUrl}`
    );

    return res.status(200).json({
      success: true,
      message: "Reel deleted successfully.",
    });
  } catch (error) {
    console.error("Delete reel error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while deleting the reel.",
    });
  }
}

/**
 * Reorder reels
 * PATCH /api/reels/reorder
 */
export async function reorderReels(req, res) {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids)) {
      return res.status(400).json({
        success: false,
        message: "Request body must contain an array of reel IDs.",
      });
    }

    if (ids.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No reel items to reorder.",
      });
    }

    const bulkOps = ids.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { order: index } },
      },
    }));

    await Reel.bulkWrite(bulkOps);

    await logActivity("Reordered Reels", "Reel", req.adminId, null, `Count: ${ids.length}`);

    return res.status(200).json({
      success: true,
      message: "Reels reordered successfully.",
    });
  } catch (error) {
    console.error("Reorder reels error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while reordering reels.",
    });
  }
}
