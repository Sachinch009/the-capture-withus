import Gallery from "../models/Gallery.js";
import { logActivity } from "../utils/logger.js";
import { deleteFile } from "../utils/storage.js";

/**
 * Get gallery items
 * GET /api/gallery
 */
export async function getGallery(req, res) {
  try {
    const { category, featured } = req.query;
    const filter = {};

    if (category !== undefined) {
      if (typeof category !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid category parameter format.",
        });
      }
      filter.category = category;
    }

    if (featured !== undefined) {
      if (typeof featured !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid featured parameter format.",
        });
      }
      if (featured === "true") {
        filter.featured = true;
      }
    }

    const items = await Gallery.find(filter).sort({ order: 1 });

    return res.status(200).json({
      success: true,
      data: items,
    });
  } catch (error) {
    console.error("Get gallery error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while fetching gallery items.",
    });
  }
}

/**
 * Create a gallery item
 * POST /api/gallery
 */
export async function createGalleryItem(req, res) {
  try {
    const { image, alt, caption, category, featured } = req.body;

    if (!image || !category) {
      return res.status(400).json({
        success: false,
        message: "Image and category are required.",
      });
    }

    // Get max order to append at the end
    const lastItem = await Gallery.findOne().sort({ order: -1 });
    const order = lastItem ? lastItem.order + 1 : 0;

    const item = await Gallery.create({
      image,
      alt: alt || "",
      caption: caption || "",
      category,
      featured: !!featured,
      order,
    });

    await logActivity(
      "Created Gallery Item",
      "Gallery",
      req.adminId,
      item._id,
      `Category: ${category}`
    );

    return res.status(201).json({
      success: true,
      message: "Gallery item created successfully.",
      data: item,
    });
  } catch (error) {
    console.error("Create gallery item error:", error);
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    return res.status(500).json({
      success: false,
      message: "An error occurred while creating gallery item.",
    });
  }
}

/**
 * Update a gallery item
 * PUT /api/gallery/:id
 */
export async function updateGalleryItem(req, res) {
  try {
    const { image, alt, caption, category, featured, order } = req.body;
    const item = await Gallery.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Gallery item not found.",
      });
    }

    if (image !== undefined) item.image = image;
    if (alt !== undefined) item.alt = alt;
    if (caption !== undefined) item.caption = caption;
    if (category !== undefined) item.category = category;
    if (featured !== undefined) item.featured = featured;
    if (order !== undefined) item.order = order;

    await item.save();

    await logActivity(
      "Updated Gallery Item",
      "Gallery",
      req.adminId,
      item._id,
      `Category: ${item.category}`
    );

    return res.status(200).json({
      success: true,
      message: "Gallery item updated successfully.",
      data: item,
    });
  } catch (error) {
    console.error("Update gallery item error:", error);
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    return res.status(500).json({
      success: false,
      message: "An error occurred while updating gallery item.",
    });
  }
}

/**
 * Delete a gallery item
 * DELETE /api/gallery/:id
 */
export async function deleteGalleryItem(req, res) {
  try {
    const item = await Gallery.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Gallery item not found.",
      });
    }

    // Clean up physical file on disk
    if (item.image) {
      const filename = item.image.startsWith("/uploads/") ? item.image.replace("/uploads/", "") : item.image;
      deleteFile(filename);
    }

    await logActivity(
      "Deleted Gallery Item",
      "Gallery",
      req.adminId,
      req.params.id,
      `Category: ${item.category}`
    );

    return res.status(200).json({
      success: true,
      message: "Gallery item deleted successfully.",
    });
  } catch (error) {
    console.error("Delete gallery item error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while deleting gallery item.",
    });
  }
}

/**
 * Reorder gallery items
 * PATCH /api/gallery/reorder
 */
export async function reorderGalleryItems(req, res) {
  try {
    const { ids } = req.body; // Array of IDs in the new order

    if (!Array.isArray(ids)) {
      return res.status(400).json({
        success: false,
        message: "Request body must contain an array of gallery IDs.",
      });
    }

    if (ids.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No gallery items to reorder.",
      });
    }

    const bulkOps = ids.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { order: index } },
      },
    }));

    await Gallery.bulkWrite(bulkOps);

    await logActivity("Reordered Gallery", "Gallery", req.adminId, null, `Count: ${ids.length}`);

    return res.status(200).json({
      success: true,
      message: "Gallery items reordered successfully.",
    });
  } catch (error) {
    console.error("Reorder gallery error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while reordering gallery items.",
    });
  }
}
