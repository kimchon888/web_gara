// routes/serviceRoutes.js
import express from "express";
import {
  getServices,
  getActiveServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
  toggleServiceStatus,
  getServiceStats,
} from "../controllers/serviceController.js";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";

const router = express.Router();

// Public routes - Lấy danh sách dịch vụ
router.get("/", getServices);
router.get("/active", getActiveServices);
router.get("/stats", verifyToken, verifyAdmin, getServiceStats);
router.get("/:id", getServiceById);

// Admin routes - CRUD dịch vụ
router.post("/", verifyToken, verifyAdmin, createService);
router.put("/:id", verifyToken, verifyAdmin, updateService);
router.patch("/:id/toggle", verifyToken, verifyAdmin, toggleServiceStatus);
router.delete("/:id", verifyToken, verifyAdmin, deleteService);

export default router;
