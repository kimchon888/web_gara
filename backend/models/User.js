// backend/models/User.js
import db from "../config/db.js";

const User = {
  // Tạo user mới
  create: (data) => {
    return new Promise((resolve, reject) => {
      const sql = `INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)`;
      db.query(
        sql,
        [data.name, data.email, data.password, data.phone || null, data.role || "user"],
        (err, result) => {
          if (err) return reject(err);
          resolve({ id: result.insertId, ...data });
        }
      );
    });
  },

  // Tìm user theo email
  findByEmail: (email) => {
    return new Promise((resolve, reject) => {
      const sql = "SELECT * FROM users WHERE email = ?";
      db.query(sql, [email], (err, results) => {
        if (err) return reject(err);
        resolve(results[0]);
      });
    });
  },

  // Tìm user theo ID
  findById: (id) => {
    return new Promise((resolve, reject) => {
      const sql = "SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?";
      db.query(sql, [id], (err, results) => {
        if (err) return reject(err);
        resolve(results[0]);
      });
    });
  },

  // Lấy tất cả users (Admin)
  findAll: () => {
    return new Promise((resolve, reject) => {
      const sql = "SELECT id, name, email, phone, role, created_at FROM users ORDER BY created_at DESC";
      db.query(sql, (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  // Cập nhật user
  update: (id, data) => {
    return new Promise((resolve, reject) => {
      const sql = "UPDATE users SET name = ?, email = ?, phone = ? WHERE id = ?";
      db.query(sql, [data.name, data.email, data.phone || null, id], (err, result) => {
        if (err) return reject(err);
        resolve(result.affectedRows);
      });
    });
  },

  // Cập nhật password
  updatePassword: (id, hashedPassword) => {
    return new Promise((resolve, reject) => {
      const sql = "UPDATE users SET password = ? WHERE id = ?";
      db.query(sql, [hashedPassword, id], (err, result) => {
        if (err) return reject(err);
        resolve(result.affectedRows);
      });
    });
  },

  // Xóa user
  delete: (id) => {
    return new Promise((resolve, reject) => {
      const sql = "DELETE FROM users WHERE id = ?";
      db.query(sql, [id], (err, result) => {
        if (err) return reject(err);
        resolve(result.affectedRows);
      });
    });
  },

  // Đếm tổng users
  count: () => {
    return new Promise((resolve, reject) => {
      const sql = "SELECT COUNT(*) as count FROM users";
      db.query(sql, (err, results) => {
        if (err) return reject(err);
        resolve(results[0].count);
      });
    });
  },
};

export default User;
