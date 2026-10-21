import Faq from "../models/Faq.js";
import { logActivity } from "../utils/logger.js";

/**
 * Get FAQs
 * GET /api/faqs
 */
export async function getFaqs(req, res) {
  try {
    const { all } = req.query;
    if (all !== undefined && typeof all !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid all parameter format.",
      });
    }
    const filter = all === "true" ? {} : { active: { $ne: false } };
    const faqs = await Faq.find(filter).sort({ order: 1 });

    return res.status(200).json({
      success: true,
      data: faqs,
    });
  } catch (error) {
    console.error("Get FAQs error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while fetching FAQs.",
    });
  }
}

/**
 * Create a FAQ
 * POST /api/faqs
 */
export async function createFaq(req, res) {
  try {
    const { question, answer, active } = req.body;

    if (!question || !answer) {
      return res.status(400).json({
        success: false,
        message: "Question and answer are required.",
      });
    }

    // Get max order to append at the end
    const lastFaq = await Faq.findOne().sort({ order: -1 });
    const order = lastFaq ? lastFaq.order + 1 : 0;

    const faq = await Faq.create({
      question,
      answer,
      active: active !== undefined ? active : true,
      order,
    });

    await logActivity(
      "Created FAQ",
      "Faq",
      req.adminId,
      faq._id,
      `Question: ${question.substring(0, 40)}...`
    );

    return res.status(201).json({
      success: true,
      message: "FAQ created successfully.",
      data: faq,
    });
  } catch (error) {
    console.error("Create FAQ error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while creating FAQ.",
    });
  }
}

/**
 * Update a FAQ
 * PUT /api/faqs/:id
 */
export async function updateFaq(req, res) {
  try {
    const { question, answer, active, order } = req.body;
    const faq = await Faq.findById(req.params.id);

    if (!faq) {
      return res.status(404).json({
        success: false,
        message: "FAQ not found.",
      });
    }

    if (question !== undefined) faq.question = question;
    if (answer !== undefined) faq.answer = answer;
    if (active !== undefined) faq.active = active;
    if (order !== undefined) faq.order = order;

    await faq.save();

    await logActivity(
      "Updated FAQ",
      "Faq",
      req.adminId,
      faq._id,
      `Question: ${faq.question.substring(0, 40)}...`
    );

    return res.status(200).json({
      success: true,
      message: "FAQ updated successfully.",
      data: faq,
    });
  } catch (error) {
    console.error("Update FAQ error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while updating FAQ.",
    });
  }
}

/**
 * Delete a FAQ
 * DELETE /api/faqs/:id
 */
export async function deleteFaq(req, res) {
  try {
    const faq = await Faq.findByIdAndDelete(req.params.id);

    if (!faq) {
      return res.status(404).json({
        success: false,
        message: "FAQ not found.",
      });
    }

    await logActivity(
      "Deleted FAQ",
      "Faq",
      req.adminId,
      req.params.id,
      `Question: ${faq.question.substring(0, 40)}...`
    );

    return res.status(200).json({
      success: true,
      message: "FAQ deleted successfully.",
    });
  } catch (error) {
    console.error("Delete FAQ error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while deleting FAQ.",
    });
  }
}

/**
 * Reorder FAQs
 * PATCH /api/faqs/reorder
 */
export async function reorderFaqs(req, res) {
  try {
    const { ids } = req.body; // Array of IDs in the new order

    if (!Array.isArray(ids)) {
      return res.status(400).json({
        success: false,
        message: "Request body must contain an array of FAQ IDs.",
      });
    }

    if (ids.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No FAQ items to reorder.",
      });
    }

    const bulkOps = ids.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { order: index } },
      },
    }));

    await Faq.bulkWrite(bulkOps);

    await logActivity("Reordered FAQs", "Faq", req.adminId, null, `Count: ${ids.length}`);

    return res.status(200).json({
      success: true,
      message: "FAQs reordered successfully.",
    });
  } catch (error) {
    console.error("Reorder FAQs error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while reordering FAQs.",
    });
  }
}
