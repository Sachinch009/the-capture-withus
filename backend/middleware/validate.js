import { validationResult } from "express-validator";

/**
 * Centralized express-validator error handler.
 * Use after validation chains in route definitions.
 */
export function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg);
    return res.status(400).json({
      success: false,
      message: messages[0], // Return first error for cleaner UX
      errors: messages,
    });
  }
  next();
}

/**
 * Validate that a string is a valid MongoDB ObjectId.
 */
export function isValidObjectId(id) {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

/**
 * Middleware to validate :id param is a valid ObjectId.
 * Prevents CastError crashes on invalid IDs.
 */
export function validateObjectId(req, res, next) {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid ID format.",
    });
  }
  next();
}
