import Admin from "../models/Admin.js";
import jwt from "jsonwebtoken";

/**
 * Log in admin
 * POST /api/auth/login
 */
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide both email and password.",
      });
    }

    const admin = await Admin.findOne({ email }).select("+password");
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Incorrect Username or Password.",
      });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Incorrect Username or Password.",
      });
    }

    // Generate JWT token
    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });

    // Set cookie (sameSite: 'none' and secure: true in production for cross-domain cookie delivery)
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      path: "/",
    });

    // Convert admin doc (which excludes password via schema.methods.toJSON)
    const adminData = admin.toJSON();

    return res.status(200).json({
      success: true,
      message: "Logged in successfully.",
      data: adminData,
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "An internal server error occurred during login.",
    });
  }
}

/**
 * Log out admin
 * POST /api/auth/logout
 */
export async function logout(req, res) {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({
      success: false,
      message: "An internal server error occurred during logout.",
    });
  }
}

/**
 * Get current admin user
 * GET /api/auth/me
 */
export async function me(req, res) {
  try {
    const admin = await Admin.findById(req.adminId);
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: admin,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return res.status(500).json({
      success: false,
      message: "An internal server error occurred while fetching profile.",
    });
  }
}

/**
 * Get all admin users
 * GET /api/auth/admins
 */
export async function getAdmins(req, res) {
  try {
    const admins = await Admin.find().sort({ createdAt: 1 });
    return res.status(200).json({
      success: true,
      data: admins,
    });
  } catch (error) {
    console.error("Get admins error:", error);
    return res.status(500).json({
      success: false,
      message: "An internal server error occurred while fetching admins.",
    });
  }
}

/**
 * Create a new admin
 * POST /api/auth/admins
 */
export async function createAdmin(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide both email and password.",
      });
    }

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: "An admin with this email already exists.",
      });
    }

    // Password policy check (12+ characters, uppercase, lowercase, number, symbol)
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{12,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 12 characters and contain uppercase, lowercase, number, and special character.",
      });
    }

    const displayName = name || email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    const newAdmin = await Admin.create({ name: displayName, email, password });
    return res.status(201).json({
      success: true,
      message: "Admin account created successfully.",
      data: newAdmin,
    });
  } catch (error) {
    console.error("Create admin error:", error);
    return res.status(500).json({
      success: false,
      message: "An internal server error occurred while creating admin.",
    });
  }
}

/**
 * Delete an admin
 * DELETE /api/auth/admins/:id
 */
export async function deleteAdmin(req, res) {
  try {
    const { id } = req.params;

    // Prevent deleting oneself
    if (id === req.adminId) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own admin account.",
      });
    }

    // Verify there is at least one other admin remaining so we don't lock everyone out
    const adminCount = await Admin.countDocuments();
    if (adminCount <= 1) {
      return res.status(400).json({
        success: false,
        message: "At least one admin account must remain.",
      });
    }

    const deleted = await Admin.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Admin account not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Admin account deleted successfully.",
    });
  } catch (error) {
    console.error("Delete admin error:", error);
    return res.status(500).json({
      success: false,
      message: "An internal server error occurred while deleting admin.",
    });
  }
}

/**
 * Update current admin's profile (name, and optionally password)
 * PUT /api/auth/profile
 */
export async function updateProfile(req, res) {
  try {
    const { name, currentPassword, newPassword } = req.body;
    
    const admin = await Admin.findById(req.adminId).select("+password");
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin profile not found.",
      });
    }

    if (name) {
      admin.name = name.trim();
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: "Please provide your current password to set a new password.",
        });
      }
      
      const isMatch = await admin.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: "Incorrect current password.",
        });
      }

      // Password policy check (12+ characters, uppercase, lowercase, number, symbol)
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{12,}$/;
      if (!passwordRegex.test(newPassword)) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 12 characters and contain uppercase, lowercase, number, and special character.",
        });
      }

      admin.password = newPassword;
    }

    await admin.save();
    
    // Log the profile update activity
    import("../utils/logger.js").then(({ logActivity }) => {
      logActivity("Updated Profile", "admins", admin._id, admin._id, `Updated name/password for ${admin.email}`);
    });

    const adminData = admin.toJSON();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: adminData,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({
      success: false,
      message: "An internal server error occurred while updating profile.",
    });
  }
}

