// backend/models/Maintenance.js
import db from "../config/db.js";

const Maintenance = {
  // Tạo maintenance record
  create: (data) => {
    return new Promise((resolve, reject) => {
      const sql = `INSERT INTO maintenance_records 
        (booking_id, user_id, car, license_plate, description, mechanic_notes, actual_cost, started_at, status) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
      
      db.query(
        sql,
        [
          data.booking_id,
          data.user_id,
          data.car,
          data.license_plate || null,
          data.description,
          data.mechanic_notes || null,
          data.actual_cost || 0,
          data.started_at || new Date(),
          data.status || 'pending'
        ],
        (err, result) => {
          if (err) return reject(err);
          resolve({ id: result.insertId, ...data });
        }
      );
    });
  },

  // Lấy tất cả maintenance records
  findAll: () => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          m.*,
          u.name as user_name,
          u.email as user_email,
          u.phone as user_phone,
          b.owner_name,
          b.appointment_date,
          b.total_amount as booking_amount
        FROM maintenance_records m
        LEFT JOIN users u ON m.user_id = u.id
        LEFT JOIN bookings b ON m.booking_id = b.id
        ORDER BY m.created_at DESC
      `;
      db.query(sql, (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  // Lấy theo ID
  findById: (id) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          m.*,
          u.name as user_name,
          u.email as user_email,
          b.owner_name,
          b.phone as owner_phone,
          b.appointment_date
        FROM maintenance_records m
        LEFT JOIN users u ON m.user_id = u.id
        LEFT JOIN bookings b ON m.booking_id = b.id
        WHERE m.id = ?
      `;
      db.query(sql, [id], (err, results) => {
        if (err) return reject(err);
        resolve(results[0]);
      });
    });
  },

  // Lấy theo user_id
  findByUserId: (userId) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          m.*,
          b.owner_name,
          b.phone as owner_phone,
          b.appointment_date
        FROM maintenance_records m
        LEFT JOIN bookings b ON m.booking_id = b.id
        WHERE m.user_id = ?
        ORDER BY m.created_at DESC
      `;
      db.query(sql, [userId], (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  // Lấy theo booking_id
  findByBookingId: (bookingId) => {
    return new Promise((resolve, reject) => {
      const sql = "SELECT * FROM maintenance_records WHERE booking_id = ?";
      db.query(sql, [bookingId], (err, results) => {
        if (err) return reject(err);
        resolve(results[0]);
      });
    });
  },

  // Cập nhật maintenance
  update: (id, data) => {
    return new Promise((resolve, reject) => {
      const sql = `UPDATE maintenance_records SET 
        description = ?, mechanic_notes = ?, actual_cost = ?, status = ?
        WHERE id = ?`;
      db.query(
        sql,
        [
          data.description,
          data.mechanic_notes || null,
          data.actual_cost || 0,
          data.status,
          id
        ],
        (err, result) => {
          if (err) return reject(err);
          resolve(result.affectedRows);
        }
      );
    });
  },

  // Cập nhật trạng thái
  updateStatus: (id, status, completedAt = null) => {
    return new Promise((resolve, reject) => {
      let sql, params;
      
      if (status === 'completed' && completedAt) {
        sql = "UPDATE maintenance_records SET status = ?, completed_at = ? WHERE id = ?";
        params = [status, completedAt, id];
      } else {
        sql = "UPDATE maintenance_records SET status = ? WHERE id = ?";
        params = [status, id];
      }
      
      db.query(sql, params, (err, result) => {
        if (err) return reject(err);
        resolve(result.affectedRows);
      });
    });
  },

  // Hoàn thành maintenance
  complete: (id, data) => {
    return new Promise((resolve, reject) => {
      const sql = `UPDATE maintenance_records SET 
        status = 'completed',
        mechanic_notes = ?,
        actual_cost = ?,
        completed_at = NOW()
        WHERE id = ?`;
      db.query(
        sql,
        [data.mechanic_notes || null, data.actual_cost || 0, id],
        (err, result) => {
          if (err) return reject(err);
          resolve(result.affectedRows);
        }
      );
    });
  },

  // Xóa
  delete: (id) => {
    return new Promise((resolve, reject) => {
      const sql = "DELETE FROM maintenance_records WHERE id = ?";
      db.query(sql, [id], (err, result) => {
        if (err) return reject(err);
        resolve(result.affectedRows);
      });
    });
  },

  // Đếm theo status
  countByStatus: () => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT status, COUNT(*) as count 
        FROM maintenance_records 
        GROUP BY status
      `;
      db.query(sql, (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  // Tính tổng doanh thu
  getTotalRevenue: () => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT SUM(actual_cost) as total 
        FROM maintenance_records 
        WHERE status = 'completed'
      `;
      db.query(sql, (err, results) => {
        if (err) return reject(err);
        resolve(results[0].total || 0);
      });
    });
  },

  // Lấy recent maintenance
  getRecent: (limit = 5) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT m.*, u.name as user_name, b.owner_name
        FROM maintenance_records m
        LEFT JOIN users u ON m.user_id = u.id
        LEFT JOIN bookings b ON m.booking_id = b.id
        ORDER BY m.created_at DESC 
        LIMIT ?
      `;
      db.query(sql, [limit], (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  }
};

export default Maintenance;
