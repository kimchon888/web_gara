// routes/bookingRoutes.js
import express from "express";
import {
  createBooking,
  getBookings,
  getBookingById,
  updateBookingStatus,
  updateBooking,
  deleteBooking,
  getUserBookings,
  cancelBooking,
} from "../controllers/bookingController.js";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";

const router = express.Router();

// Public/User routes
router.post("/", verifyToken, createBooking);
router.get("/my", verifyToken, getUserBookings);
router.patch("/:id/cancel", verifyToken, cancelBooking);

// Admin routes
router.get("/", verifyToken, verifyAdmin, getBookings);
router.get("/:id", verifyToken, getBookingById);
router.put("/:id", verifyToken, verifyAdmin, updateBookingStatus);
router.patch("/:id", verifyToken, verifyAdmin, updateBooking);
router.delete("/:id", verifyToken, verifyAdmin, deleteBooking);

export default router;
