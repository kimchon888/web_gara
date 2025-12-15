// backend/controllers/userController.js
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

// Validation helper
const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// Đăng ký
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin" });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: "Email không hợp lệ" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Mật khẩu phải có ít nhất 6 ký tự" });
    }

    // Kiểm tra email đã tồn tại
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: "Email đã tồn tại" });
    }

    // Hash password
    const hashedPassword = bcrypt.hashSync(password, 10);

    // Tạo user mới
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "user",
    });

    res.status(201).json({
      message: "Đăng ký thành công!",
      user: { id: newUser.id, name, email, role: role || "user" },
    });
  } catch (error) {
    console.error("❌ Lỗi registerUser:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// Đăng nhập
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin" });
    }

    // Tìm user
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ message: "Email hoặc mật khẩu không đúng" });
    }

    // Kiểm tra password
    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Email hoặc mật khẩu không đúng" });
    }

    // Tạo token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Đăng nhập thành công!",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("❌ Lỗi loginUser:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// Lấy danh sách user (Admin only)
export const getUsers = async (req, res) => {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (error) {
    console.error("❌ Lỗi getUsers:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// Lấy thông tin user hiện tại
export const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "Người dùng không tồn tại" });
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
    });
  } catch (error) {
    console.error("❌ Lỗi getCurrentUser:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// Cập nhật user
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, password, role } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin" });
    }

    const updateData = { name, email, phone };
    
    // Nếu có password mới
    if (password) {
      updateData.password = bcrypt.hashSync(password, 10);
    }
    
    // Nếu có role (chỉ admin mới được đổi)
    if (role && ["admin", "staff", "customer"].includes(role)) {
      updateData.role = role;
    }

    await User.update(id, updateData);
    res.json({ message: "Cập nhật thành công!" });
  } catch (error) {
    console.error("❌ Lỗi updateUser:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// Đổi role user (Admin only)
export const changeUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!role || !["admin", "staff", "customer"].includes(role)) {
      return res.status(400).json({ message: "Vai trò không hợp lệ" });
    }

    await User.update(id, { role });
    res.json({ message: "Đổi vai trò thành công!" });
  } catch (error) {
    console.error("❌ Lỗi changeUserRole:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

// Xóa user
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await User.delete(id);
    res.json({ message: "Xóa người dùng thành công!" });
  } catch (error) {
    console.error("❌ Lỗi deleteUser:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
