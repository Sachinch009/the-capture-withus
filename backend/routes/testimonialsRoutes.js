import express from "express";
import {
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from "../controllers/testimonialsController.js";
import { verifyToken } from "../middleware/auth.js";
import { validateObjectId } from "../middleware/validate.js";

const router = express.Router();

router.get("/", getTestimonials);
router.post("/", verifyToken, createTestimonial);
router.put("/:id", [verifyToken, validateObjectId], updateTestimonial);
router.delete("/:id", [verifyToken, validateObjectId], deleteTestimonial);

export default router;
