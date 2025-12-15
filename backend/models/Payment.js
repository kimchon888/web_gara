// backend/models/Payment.js
import db from "../config/db.js";

const Payment = {
  // Tạo payment mới
  create: (data) => {
    return new Promise((resolve, reject) => {
      const sql = `INSERT INTO payments 
                   (booking_id, maintenance_id, user_id, amount, payment_method, payment_status, transaction_id, notes) 
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
      db.query(
        sql,
        [
          data.booking_id,
          data.maintenance_id || null,
          data.user_id,
          data.amount,
          data.payment_method || 'cash',
          data.payment_status || 'pending',
          data.transaction_id || null,
          data.notes || null,
        ],
        (err, result) => {
          if (err) return reject(err);
          resolve({ id: result.insertId, ...data });
        }
      );
    });
  },

  // Lấy tất cả payments (Admin)
  findAll: () => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          p.*,
          u.name as user_name,
          u.email as user_email,
          b.car,
          b.license_plate
        FROM payments p
        JOIN users u ON p.user_id = u.id
        JOIN bookings b ON p.booking_id = b.id
        ORDER BY p.created_at DESC
      `;
      db.query(sql, (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  // Lấy payment theo ID
  findById: (id) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          p.*,
          u.name as user_name,
          u.email as user_email,
          b.car,
          b.license_plate,
          b.owner_name
        FROM payments p
        JOIN users u ON p.user_id = u.id
        JOIN bookings b ON p.booking_id = b.id
        WHERE p.id = ?
      `;
      db.query(sql, [id], (err, results) => {
        if (err) return reject(err);
        resolve(results[0]);
      });
    });
  },

  // Lấy payments của user
  findByUserId: (userId) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          p.*,
          b.car,
          b.license_plate,
          b.appointment_date
        FROM payments p
        JOIN bookings b ON p.booking_id = b.id
        WHERE p.user_id = ?
        ORDER BY p.created_at DESC
      `;
      db.query(sql, [userId], (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  // Lấy payment theo booking_id
  findByBookingId: (bookingId) => {
    return new Promise((resolve, reject) => {
      const sql = "SELECT * FROM payments WHERE booking_id = ?";
      db.query(sql, [bookingId], (err, results) => {
        if (err) return reject(err);
        resolve(results[0]);
      });
    });
  },

  // Cập nhật payment status
  updateStatus: (id, status, transactionId = null) => {
    return new Promise((resolve, reject) => {
      const sql = `UPDATE payments 
                   SET payment_status = ?, 
                       transaction_id = COALESCE(?, transaction_id),
                       paid_at = IF(? = 'completed', NOW(), paid_at)
                   WHERE id = ?`;
      db.query(sql, [status, transactionId, status, id], (err, result) => {
        if (err) return reject(err);
        resolve(result.affectedRows);
      });
    });
  },

  // Xóa payment (Admin)
  delete: (id) => {
    return new Promise((resolve, reject) => {
      const sql = "DELETE FROM payments WHERE id = ?";
      db.query(sql, [id], (err, result) => {
        if (err) return reject(err);
        resolve(result.affectedRows);
      });
    });
  },

  // Thống kê doanh thu
  getRevenue: (filters = {}) => {
    return new Promise((resolve, reject) => {
      let sql = `
        SELECT 
          payment_method,
          payment_status,
          COUNT(*) as total_payments,
          SUM(amount) as total_revenue
        FROM payments
        WHERE 1=1
      `;
      const params = [];

      if (filters.start_date) {
        sql += " AND created_at >= ?";
        params.push(filters.start_date);
      }

      if (filters.end_date) {
        sql += " AND created_at <= ?";
        params.push(filters.end_date);
      }

      sql += " GROUP BY payment_method, payment_status";

      db.query(sql, params, (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  // Đếm payments theo status
  countByStatus: () => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT payment_status, COUNT(*) as count 
        FROM payments 
        GROUP BY payment_status
      `;
      db.query(sql, (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  }
};

export default Payment;
