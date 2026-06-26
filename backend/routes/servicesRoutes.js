import express from "express";
import {
  getServices,
  createService,
  updateService,
  deleteService,
  reorderServices,
} from "../controllers/servicesController.js";
import { verifyToken } from "../middleware/auth.js";
import { validateObjectId } from "../middleware/validate.js";

const router = express.Router();

router.get("/", getServices);
router.post("/", verifyToken, createService);
router.patch("/reorder", verifyToken, reorderServices);
router.put("/:id", [verifyToken, validateObjectId], updateService);
router.delete("/:id", [verifyToken, validateObjectId], deleteService);

export default router;
