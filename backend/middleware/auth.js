import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

/**
 * JWT authentication middleware.
 * Extracts token from httpOnly cookie, verifies it, and attaches admin ID to req.
 */
export async function verifyToken(req, res, next) {
  // Support both httpOnly cookie AND Authorization: Bearer <token> header
  const authHeader = req.headers.authorization || req.headers.Authorization;
  let token = req.cookies?.token;

  if (!token && authHeader && typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required. Please log in.",
    });
  }

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  };

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Verify admin still exists in database
    const admin = await Admin.findById(decoded.id);
    if (!admin) {
      res.clearCookie("token", cookieOptions);
      return res.status(401).json({
        success: false,
        message: "Your session is invalid or user account has been deleted.",
      });
    }

    req.adminId = decoded.id;
    next();
  } catch (err) {
    res.clearCookie("token", cookieOptions);
    const message =
      err.name === "TokenExpiredError"
        ? "Session expired. Please log in again."
        : "Invalid authentication token.";

    return res.status(401).json({ success: false, message });
  }
}
