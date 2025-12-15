// backend/models/Service.js
import db from "../config/db.js";

const Service = {
  // Lấy tất cả services
  findAll: (filters = {}) => {
    return new Promise((resolve, reject) => {
      let sql = "SELECT * FROM services WHERE 1=1";
      const params = [];

      if (filters.category) {
        sql += " AND category = ?";
        params.push(filters.category);
      }

      if (filters.is_active !== undefined) {
        sql += " AND is_active = ?";
        params.push(filters.is_active);
      }

      sql += " ORDER BY category, name";

      db.query(sql, params, (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  // Lấy service theo ID
  findById: (id) => {
    return new Promise((resolve, reject) => {
      const sql = "SELECT * FROM services WHERE id = ?";
      db.query(sql, [id], (err, results) => {
        if (err) return reject(err);
        resolve(results[0]);
      });
    });
  },

  // Lấy services theo IDs (dùng khi user chọn nhiều services)
  findByIds: (ids) => {
    return new Promise((resolve, reject) => {
      const sql = "SELECT * FROM services WHERE id IN (?) AND is_active = TRUE";
      db.query(sql, [ids], (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  // Tạo service mới (Admin)
  create: (data) => {
    return new Promise((resolve, reject) => {
      const sql = `INSERT INTO services (name, description, price, duration, category, is_active) 
                   VALUES (?, ?, ?, ?, ?, ?)`;
      db.query(
        sql,
        [
          data.name,
          data.description || null,
          data.price,
          data.duration || 60,
          data.category || 'maintenance',
          data.is_active !== undefined ? data.is_active : true,
        ],
        (err, result) => {
          if (err) return reject(err);
          resolve({ id: result.insertId, ...data });
        }
      );
    });
  },

  // Cập nhật service (Admin)
  update: (id, data) => {
    return new Promise((resolve, reject) => {
      const sql = `UPDATE services 
                   SET name = ?, description = ?, price = ?, duration = ?, 
                       category = ?, is_active = ? 
                   WHERE id = ?`;
      db.query(
        sql,
        [
          data.name,
          data.description || null,
          data.price,
          data.duration || 60,
          data.category,
          data.is_active !== undefined ? data.is_active : true,
          id,
        ],
        (err, result) => {
          if (err) return reject(err);
          resolve(result.affectedRows);
        }
      );
    });
  },

  // Xóa service (Admin)
  delete: (id) => {
    return new Promise((resolve, reject) => {
      const sql = "DELETE FROM services WHERE id = ?";
      db.query(sql, [id], (err, result) => {
        if (err) return reject(err);
        resolve(result.affectedRows);
      });
    });
  },

  // Thống kê services
  getStats: () => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          category,
          COUNT(*) as total_services,
          SUM(is_active) as active_services,
          AVG(price) as avg_price
        FROM services
        GROUP BY category
      `;
      db.query(sql, (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  }
};

export default Service;
