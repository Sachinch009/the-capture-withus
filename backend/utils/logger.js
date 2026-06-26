import ActivityLog from "../models/ActivityLog.js";

/**
 * Log an admin action. Non-blocking — never throws.
 * @param {string} action - What was done (e.g., "Updated Settings", "Deleted Testimonial")
 * @param {string} entity - Which collection (e.g., "settings", "testimonials")
 * @param {string} adminId - Admin's ObjectId
 * @param {string} [entityId] - The affected document's ObjectId
 * @param {string} [details] - Optional extra info
 */
export async function logActivity(action, entity, adminId, entityId = null, details = "") {
  try {
    await ActivityLog.create({ action, entity, admin: adminId, entityId, details });

    // Maintain a rolling limit of 50 logs (FIFO/circular buffer)
    const logs = await ActivityLog.find().sort({ timestamp: -1 });
    if (logs.length > 50) {
      const idsToDelete = logs.slice(50).map(log => log._id);
      await ActivityLog.deleteMany({ _id: { $in: idsToDelete } });
    }
  } catch (err) {
    // Logging should never break the main request
    console.error("Activity log failed:", err.message);
  }
}
