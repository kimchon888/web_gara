// routes/paymentRoutes.js
import express from "express";
import {
  createPayment,
  getPayments,
  getPaymentById,
  getUserPayments,
  getPaymentByBooking,
  updatePaymentStatus,
  confirmCashPayment,
  processOnlinePayment,
  paymentCallback,
  sepayWebhook,
  getRevenueStats,
  deletePayment,
  createVietQR,
} from "../controllers/paymentController.js";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";
import asyncHandler from "../middleware/asyncHandler.js";

const router = express.Router();

// User routes
router.post("/", verifyToken, createPayment);
router.get("/my", verifyToken, getUserPayments);
router.get("/booking/:bookingId", verifyToken, getPaymentByBooking);
router.post("/process", verifyToken, processOnlinePayment);
router.get("/:id/vietqr", verifyToken, createVietQR);

// Payment callback (public for payment gateway)
router.get("/callback", paymentCallback);

// Admin routes
router.post("/sepay-webhook", asyncHandler(sepayWebhook)); // ✅ public
router.get("/", verifyToken, verifyAdmin, getPayments);
router.get("/stats", verifyToken, verifyAdmin, getRevenueStats);
router.get("/:id", verifyToken, getPaymentById);
router.patch("/:id/status", verifyToken, verifyAdmin, updatePaymentStatus);
router.patch("/:id/confirm-cash", verifyToken, verifyAdmin, confirmCashPayment);
router.delete("/:id", verifyToken, verifyAdmin, deletePayment);

export default router;
