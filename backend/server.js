// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./config/db.js";
import userRoutes from "./routes/userRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import maintenanceRoutes from "./routes/maintenanceRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";

dotenv.config();
const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/users", userRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/maintenance", maintenanceRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/payments", paymentRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({ message: "🚗 Gara Management API is running!" });
});

app.get("/health", (req, res) => res.status(200).send("ok"));

// API info
app.get("/api", (req, res) => {
  res.json({
    name: "Gara Management API",
    version: "2.0.0",
    endpoints: {
      users: "/api/users",
      bookings: "/api/bookings",
      services: "/api/services",
      payments: "/api/payments",
      maintenance: "/api/maintenance",
      stats: "/api/stats"
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("❌ Unhandled error:", err);
  if (res.headersSent) return next(err);
  res.status(500).json({ message: "Internal Server Error", error: err.message });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "API endpoint không tồn tại" });
});

// Handle unhandled rejections and uncaught exceptions
process.on("unhandledRejection", (reason) => {
  console.error("❌ Unhandled Rejection:", reason);
});

process.on("uncaughtException", (err) => {
  console.error("❌ Uncaught Exception:", err);
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server chạy tại cổng ${PORT}`);
  console.log(`📊 API Docs: http://localhost:${PORT}/api`);
});
