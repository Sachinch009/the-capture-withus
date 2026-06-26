import Testimonial from "../models/Testimonial.js";
import { logActivity } from "../utils/logger.js";
import { deleteFile } from "../utils/storage.js";

/**
 * Get testimonials
 * GET /api/testimonials
 */
export async function getTestimonials(req, res) {
  try {
    const { all } = req.query;
    if (all !== undefined && typeof all !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid all parameter format.",
      });
    }
    const filter = all === "true" ? {} : { active: true };
    const testimonials = await Testimonial.find(filter).sort({ displayOrder: 1 });

    return res.status(200).json({
      success: true,
      data: testimonials,
    });
  } catch (error) {
    console.error("Get testimonials error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while fetching testimonials.",
    });
  }
}

/**
 * Create a testimonial
 * POST /api/testimonials
 */
export async function createTestimonial(req, res) {
  try {
    const { name, type, rating, review, image, active, displayOrder } = req.body;

    if (!name || !type || !review) {
      return res.status(400).json({
        success: false,
        message: "Name, type, and review are required.",
      });
    }

    // Default displayOrder is max + 1
    let order = displayOrder;
    if (order === undefined) {
      const lastTestimonial = await Testimonial.findOne().sort({ displayOrder: -1 });
      order = lastTestimonial ? lastTestimonial.displayOrder + 1 : 0;
    }

    const testimonial = await Testimonial.create({
      name,
      type,
      rating: rating || 5,
      review,
      image: image || "",
      active: active !== undefined ? active : true,
      displayOrder: order,
    });

    await logActivity(
      "Created Testimonial",
      "Testimonial",
      req.adminId,
      testimonial._id,
      `Client: ${name}`
    );

    return res.status(201).json({
      success: true,
      message: "Testimonial created successfully.",
      data: testimonial,
    });
  } catch (error) {
    console.error("Create testimonial error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while creating testimonial.",
    });
  }
}

/**
 * Update a testimonial
 * PUT /api/testimonials/:id
 */
export async function updateTestimonial(req, res) {
  try {
    const { name, type, rating, review, image, active, displayOrder } = req.body;
    const testimonial = await Testimonial.findById(req.params.id);

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found.",
      });
    }

    if (name !== undefined) testimonial.name = name;
    if (type !== undefined) testimonial.type = type;
    if (rating !== undefined) testimonial.rating = rating;
    if (review !== undefined) testimonial.review = review;
    if (image !== undefined) testimonial.image = image;
    if (active !== undefined) testimonial.active = active;
    if (displayOrder !== undefined) testimonial.displayOrder = displayOrder;

    await testimonial.save();

    await logActivity(
      "Updated Testimonial",
      "Testimonial",
      req.adminId,
      testimonial._id,
      `Client: ${testimonial.name}`
    );

    return res.status(200).json({
      success: true,
      message: "Testimonial updated successfully.",
      data: testimonial,
    });
  } catch (error) {
    console.error("Update testimonial error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while updating testimonial.",
    });
  }
}

/**
 * Delete a testimonial
 * DELETE /api/testimonials/:id
 */
export async function deleteTestimonial(req, res) {
  try {
    const testimonial = await Testimonial.findByIdAndDelete(req.params.id);

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found.",
      });
    }

    // Clean up physical file on disk
    if (testimonial.image) {
      const filename = testimonial.image.startsWith("/uploads/") ? testimonial.image.replace("/uploads/", "") : testimonial.image;
      deleteFile(filename);
    }

    await logActivity(
      "Deleted Testimonial",
      "Testimonial",
      req.adminId,
      req.params.id,
      `Client: ${testimonial.name}`
    );

    return res.status(200).json({
      success: true,
      message: "Testimonial deleted successfully.",
    });
  } catch (error) {
    console.error("Delete testimonial error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while deleting testimonial.",
    });
  }
}
