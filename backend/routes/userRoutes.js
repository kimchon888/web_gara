// backend/routes/userRoutes.js
import express from "express";
import {
  registerUser,
  loginUser,
  getUsers,
  getCurrentUser,
  updateUser,
  deleteUser,
  changeUserRole,
} from "../controllers/userController.js";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected routes
router.get("/me", verifyToken, getCurrentUser);
router.get("/", verifyToken, verifyAdmin, getUsers);
router.put("/:id", verifyToken, verifyAdmin, updateUser);
router.patch("/:id/role", verifyToken, verifyAdmin, changeUserRole);
router.delete("/:id", verifyToken, verifyAdmin, deleteUser);

export default router;
