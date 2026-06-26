import express from "express";
import {
  getReels,
  createReel,
  updateReel,
  deleteReel,
  reorderReels,
} from "../controllers/reelsController.js";
import { verifyToken } from "../middleware/auth.js";
import { validateObjectId } from "../middleware/validate.js";

const router = express.Router();

router.get("/", getReels);
router.post("/", verifyToken, createReel);
router.patch("/reorder", verifyToken, reorderReels);
router.put("/:id", [verifyToken, validateObjectId], updateReel);
router.delete("/:id", [verifyToken, validateObjectId], deleteReel);

export default router;
