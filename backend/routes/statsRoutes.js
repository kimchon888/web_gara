// backend/routes/statsRoutes.js
import express from "express";
import { getStats, getMonthlyStats } from "../controllers/statsController.js";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";

const router = express.Router();

// Admin only routes
router.get("/", verifyToken, verifyAdmin, getStats);
router.get("/monthly", verifyToken, verifyAdmin, getMonthlyStats);

export default router;
