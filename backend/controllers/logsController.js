import ActivityLog from "../models/ActivityLog.js";

/**
 * Get recent activity logs
 * GET /api/logs
 */
export async function getActivityLogs(req, res) {
  try {
    const logs = await ActivityLog.find()
      .populate("admin", "name email")
      .sort({ timestamp: -1 })
      .limit(50);

    return res.status(200).json({
      success: true,
      data: logs,
    });
  } catch (error) {
    console.error("Get logs error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while fetching activity logs.",
    });
  }
}
