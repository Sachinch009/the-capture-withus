import express from "express";
import {
  getCaseStudies,
  createCaseStudy,
  updateCaseStudy,
  deleteCaseStudy,
} from "../controllers/caseStudiesController.js";
import { verifyToken } from "../middleware/auth.js";
import { validateObjectId } from "../middleware/validate.js";

const router = express.Router();

router.get("/", getCaseStudies);
router.post("/", verifyToken, createCaseStudy);
router.put("/:id", [verifyToken, validateObjectId], updateCaseStudy);
router.delete("/:id", [verifyToken, validateObjectId], deleteCaseStudy);

export default router;
