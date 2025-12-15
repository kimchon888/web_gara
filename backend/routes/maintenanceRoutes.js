// routes/maintenanceRoutes.js
import express from "express";
import {
  getAll,
  getById,
  create,
  update,
  updateStatus,
  complete,
  remove,
  getByUser,
  getStats,
} from "../controllers/maintenanceController.js";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";

const router = express.Router();

// User routes
router.get("/my/records", verifyToken, getByUser);

// Admin routes
router.get("/", verifyToken, verifyAdmin, getAll);
router.get("/stats", verifyToken, verifyAdmin, getStats);
router.get("/:id", verifyToken, verifyAdmin, getById);
router.post("/", verifyToken, verifyAdmin, create);
router.put("/:id", verifyToken, verifyAdmin, update);
router.patch("/:id/status", verifyToken, verifyAdmin, updateStatus);
router.patch("/:id/complete", verifyToken, verifyAdmin, complete);
router.delete("/:id", verifyToken, verifyAdmin, remove);

export default router;
