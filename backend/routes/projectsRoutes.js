import express from "express";
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../controllers/projectsController.js";
import { verifyToken } from "../middleware/auth.js";
import { validateObjectId } from "../middleware/validate.js";

const router = express.Router();

router.get("/", getProjects);
router.post("/", verifyToken, createProject);
router.put("/:id", [verifyToken, validateObjectId], updateProject);
router.delete("/:id", [verifyToken, validateObjectId], deleteProject);

export default router;
