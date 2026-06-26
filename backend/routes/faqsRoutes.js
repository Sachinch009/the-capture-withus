import express from "express";
import {
  getFaqs,
  createFaq,
  updateFaq,
  deleteFaq,
  reorderFaqs,
} from "../controllers/faqsController.js";
import { verifyToken } from "../middleware/auth.js";
import { validateObjectId } from "../middleware/validate.js";

const router = express.Router();

router.get("/", getFaqs);
router.post("/", verifyToken, createFaq);
router.patch("/reorder", verifyToken, reorderFaqs);
router.put("/:id", [verifyToken, validateObjectId], updateFaq);
router.delete("/:id", [verifyToken, validateObjectId], deleteFaq);

export default router;
