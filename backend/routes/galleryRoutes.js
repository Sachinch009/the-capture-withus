import express from "express";
import {
  getGallery,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  reorderGalleryItems,
} from "../controllers/galleryController.js";
import { verifyToken } from "../middleware/auth.js";
import { validateObjectId } from "../middleware/validate.js";

const router = express.Router();

router.get("/", getGallery);
router.post("/", verifyToken, createGalleryItem);
router.patch("/reorder", verifyToken, reorderGalleryItems);
router.put("/:id", [verifyToken, validateObjectId], updateGalleryItem);
router.delete("/:id", [verifyToken, validateObjectId], deleteGalleryItem);

export default router;
