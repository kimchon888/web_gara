// backend/models/Payment.js
import db from "../config/db.js";

const Payment = {
  // Tạo payment mới
  create: (data) => {
    return new Promise((resolve, reject) => {
      const sql = `
        INSERT INTO payments
          (booking_id, maintenance_id, user_id, amount, payment_method, payment_status, transaction_id, paid_at, notes, payment_code, qr_url)
        VALUES
          (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      const params = [
        data.booking_id,
        data.maintenance_id ?? null,
        data.user_id,
        data.amount,
        data.payment_method ?? "cash",
        data.payment_status ?? "pending",
        data.transaction_id ?? null,
        data.paid_at ?? null,
        data.notes ?? null,
        data.payment_code ?? null,
        data.qr_url ?? null,
      ];

      db.query(sql, params, (err, result) => {
        if (err) return reject(err);
        resolve({ id: result.insertId, ...data });
      });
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
      db.query("SELECT * FROM payments WHERE id = ?", [id], (err, rows) => {
        if (err) return reject(err);
        resolve(rows?.[0] || null);
      });
    });
  },

  // Lấy payments của user
  findByUserId: (userId) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          p.*,
          b.status AS booking_status,
          b.car,
          b.license_plate,
          b.appointment_date
        FROM payments p
        JOIN bookings b ON b.id = p.booking_id
        WHERE p.user_id = ?
          AND b.status = 'completed'
        ORDER BY p.created_at DESC
      `;
      db.query(sql, [userId], (err, rows) => {
        if (err) return reject(err);
        resolve(rows || []);
      });
    });
  },

  // Lấy payment theo booking_id
  findByBookingId: (bookingId) => {
    return new Promise((resolve, reject) => {
      db.query("SELECT * FROM payments WHERE booking_id = ? ORDER BY id DESC LIMIT 1", [bookingId], (err, rows) => {
        if (err) return reject(err);
        resolve(rows?.[0] || null);
      });
    });
  },

  // Cập nhật payment status
  updateStatus: (id, status, transactionId = null, paidAt = null) => {
    return new Promise((resolve, reject) => {
      const sql = `
        UPDATE payments
        SET payment_status = ?,
            transaction_id = COALESCE(?, transaction_id),
            paid_at = COALESCE(?, paid_at)
        WHERE id = ?
      `;
      db.query(sql, [status, transactionId, paidAt, id], (err, result) => {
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
  },

  findByPaymentCode: (code) => {
    return new Promise((resolve, reject) => {
      db.query("SELECT * FROM payments WHERE payment_code = ? ORDER BY id DESC LIMIT 1", [code], (err, rows) => {
        if (err) return reject(err);
        resolve(rows?.[0] || null);
      });
    });
  },

  updateQrUrl: (id, qrUrl) => {
    return new Promise((resolve, reject) => {
      db.query("UPDATE payments SET qr_url = ? WHERE id = ?", [qrUrl, id], (err, result) => {
        if (err) return reject(err);
        resolve(result.affectedRows);
      });
    });
  },

  getStats: () => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN payment_status = 'pending' THEN 1 ELSE 0 END) AS pending,
          SUM(CASE WHEN payment_status = 'completed' THEN 1 ELSE 0 END) AS completed,
          COALESCE(SUM(CASE WHEN payment_status = 'completed' THEN amount ELSE 0 END), 0) AS totalRevenue,
          COALESCE(SUM(
            CASE
              WHEN payment_status = 'completed'
               AND paid_at IS NOT NULL
               AND DATE(paid_at) = CURDATE()
              THEN amount ELSE 0
            END
          ), 0) AS todayRevenue
        FROM payments
      `;
      db.query(sql, (err, results) => {
        if (err) return reject(err);
        resolve(results[0]);
      });
    });
  }
};

export default Payment;
