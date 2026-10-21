import Service from "../models/Service.js";
import { logActivity } from "../utils/logger.js";
import { deleteFile } from "../utils/storage.js";

/**
 * Get all services
 * GET /api/services
 */
export async function getServices(req, res) {
  try {
    const { all } = req.query;
    if (all !== undefined && typeof all !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid all parameter format.",
      });
    }
    const filter = all === "true" ? {} : { active: true };
    const services = await Service.find(filter).sort({ order: 1 });

    return res.status(200).json({
      success: true,
      data: services,
    });
  } catch (error) {
    console.error("Get services error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while fetching services.",
    });
  }
}

/**
 * Create a service
 * POST /api/services
 */
export async function createService(req, res) {
  try {
    const { title, description, badge, image, active } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required.",
      });
    }

    // Get max order to append at the end
    const lastService = await Service.findOne().sort({ order: -1 });
    const order = lastService ? lastService.order + 1 : 0;

    const service = await Service.create({
      title,
      description,
      badge,
      image,
      active,
      order,
    });

    await logActivity("Created Service", "Service", req.adminId, service._id, `Title: ${title}`);

    return res.status(201).json({
      success: true,
      message: "Service created successfully.",
      data: service,
    });
  } catch (error) {
    console.error("Create service error:", error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "A service with this title/slug already exists.",
      });
    }
    return res.status(500).json({
      success: false,
      message: "An error occurred while creating service.",
    });
  }
}

/**
 * Update a service
 * PUT /api/services/:id
 */
export async function updateService(req, res) {
  try {
    const { title, description, badge, image, active, order } = req.body;
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    if (title !== undefined) service.title = title;
    if (description !== undefined) service.description = description;
    if (badge !== undefined) service.badge = badge;
    if (image !== undefined) service.image = image;
    if (active !== undefined) service.active = active;
    if (order !== undefined) service.order = order;

    await service.save();

    await logActivity("Updated Service", "Service", req.adminId, service._id, `Title: ${service.title}`);

    return res.status(200).json({
      success: true,
      message: "Service updated successfully.",
      data: service,
    });
  } catch (error) {
    console.error("Update service error:", error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "A service with this title/slug already exists.",
      });
    }
    return res.status(500).json({
      success: false,
      message: "An error occurred while updating service.",
    });
  }
}

/**
 * Delete a service
 * DELETE /api/services/:id
 */
export async function deleteService(req, res) {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    // Clean up physical file on disk
    if (service.image) {
      const filename = service.image.startsWith("/uploads/") ? service.image.replace("/uploads/", "") : service.image;
      deleteFile(filename);
    }

    await logActivity("Deleted Service", "Service", req.adminId, req.params.id, `Title: ${service.title}`);

    return res.status(200).json({
      success: true,
      message: "Service deleted successfully.",
    });
  } catch (error) {
    console.error("Delete service error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while deleting service.",
    });
  }
}

/**
 * Reorder services
 * PATCH /api/services/reorder
 */
export async function reorderServices(req, res) {
  try {
    const { ids } = req.body; // Array of IDs in the new order

    if (!Array.isArray(ids)) {
      return res.status(400).json({
        success: false,
        message: "Request body must contain an array of service IDs.",
      });
    }

    if (ids.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No service items to reorder.",
      });
    }

    const bulkOps = ids.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { order: index } },
      },
    }));

    await Service.bulkWrite(bulkOps);

    await logActivity("Reordered Services", "Service", req.adminId, null, `Count: ${ids.length}`);

    return res.status(200).json({
      success: true,
      message: "Services reordered successfully.",
    });
  } catch (error) {
    console.error("Reorder services error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while reordering services.",
    });
  }
}
