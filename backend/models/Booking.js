// backend/models/Booking.js
import db from "../config/db.js";

const Booking = {
  // Tạo booking mới với services
  create: async (data) => {
    return new Promise((resolve, reject) => {
      const sql = `INSERT INTO bookings 
        (user_id, owner_name, phone, email, car, license_plate, appointment_date, notes, total_amount, status, payment_method) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
      
      db.query(
        sql,
        [
          data.user_id,
          data.owner_name,
          data.phone,
          data.email,
          data.car,
          data.license_plate || null,
          data.appointment_date,
          data.notes || null,
          data.total_amount || 0,
          data.status || 'pending',
          data.payment_method || 'cash'
        ],
        (err, result) => {
          if (err) return reject(err);
          resolve({ id: result.insertId, ...data });
        }
      );
    });
  },

  // Thêm services vào booking
  addServices: (bookingId, services) => {
    return new Promise((resolve, reject) => {
      if (!services || services.length === 0) {
        return resolve([]);
      }

      const values = services.map(s => [
        bookingId,
        s.service_id,
        s.service_name,
        s.service_price,
        s.quantity || 1,
        s.service_price * (s.quantity || 1)
      ]);

      const sql = `INSERT INTO booking_services 
        (booking_id, service_id, service_name, service_price, quantity, subtotal) 
        VALUES ?`;
      
      db.query(sql, [values], (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });
  },

  // Lấy tất cả bookings (Admin)
  findAll: () => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          b.*,
          u.name as user_name,
          GROUP_CONCAT(
            JSON_OBJECT(
              'id', bs.id,
              'service_id', bs.service_id,
              'service_name', bs.service_name,
              'service_price', bs.service_price,
              'quantity', bs.quantity,
              'subtotal', bs.subtotal
            )
          ) as services_json
        FROM bookings b
        LEFT JOIN users u ON b.user_id = u.id
        LEFT JOIN booking_services bs ON b.id = bs.booking_id
        GROUP BY b.id
        ORDER BY b.created_at DESC
      `;
      db.query(sql, (err, results) => {
        if (err) return reject(err);
        // Parse services JSON
        const bookings = results.map(b => ({
          ...b,
          services: b.services_json ? JSON.parse(`[${b.services_json}]`) : []
        }));
        resolve(bookings);
      });
    });
  },

  // Lấy booking theo ID
  findById: (id) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          b.*,
          u.name as user_name
        FROM bookings b
        LEFT JOIN users u ON b.user_id = u.id
        WHERE b.id = ?
      `;
      db.query(sql, [id], async (err, results) => {
        if (err) return reject(err);
        if (!results[0]) return resolve(null);
        
        const booking = results[0];
        
        // Lấy services
        const servicesSql = "SELECT * FROM booking_services WHERE booking_id = ?";
        db.query(servicesSql, [id], (err2, services) => {
          if (err2) return reject(err2);
          booking.services = services || [];
          resolve(booking);
        });
      });
    });
  },

  // Lấy bookings của user
  findByUserId: (userId) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          b.*,
          GROUP_CONCAT(
            JSON_OBJECT(
              'service_name', bs.service_name,
              'service_price', bs.service_price,
              'quantity', bs.quantity,
              'subtotal', bs.subtotal
            )
          ) as services_json
        FROM bookings b
        LEFT JOIN booking_services bs ON b.id = bs.booking_id
        WHERE b.user_id = ?
        GROUP BY b.id
        ORDER BY b.created_at DESC
      `;
      db.query(sql, [userId], (err, results) => {
        if (err) return reject(err);
        const bookings = results.map(b => ({
          ...b,
          services: b.services_json ? JSON.parse(`[${b.services_json}]`) : []
        }));
        resolve(bookings);
      });
    });
  },

  // Lấy bookings theo email
  findByEmail: (email) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          b.*,
          GROUP_CONCAT(
            JSON_OBJECT(
              'service_name', bs.service_name,
              'service_price', bs.service_price
            )
          ) as services_json
        FROM bookings b
        LEFT JOIN booking_services bs ON b.id = bs.booking_id
        WHERE b.email = ?
        GROUP BY b.id
        ORDER BY b.created_at DESC
      `;
      db.query(sql, [email], (err, results) => {
        if (err) return reject(err);
        const bookings = results.map(b => ({
          ...b,
          services: b.services_json ? JSON.parse(`[${b.services_json}]`) : []
        }));
        resolve(bookings);
      });
    });
  },

  // Cập nhật trạng thái
  updateStatus: (id, status) => {
    return new Promise((resolve, reject) => {
      // Map status từ tiếng Việt sang enum trong DB
      const statusMap = {
        'Chờ duyệt': 'pending',
        'Đã xác nhận': 'confirmed',
        'Đang xử lý': 'in_service',
        'Đã hoàn thành': 'completed',
        'Đã hủy': 'cancelled',
        'pending': 'pending',
        'confirmed': 'confirmed',
        'in_service': 'in_service',
        'completed': 'completed',
        'cancelled': 'cancelled'
      };
      
      const dbStatus = statusMap[status] || status;
      const sql = "UPDATE bookings SET status = ? WHERE id = ?";
      db.query(sql, [dbStatus, id], (err, result) => {
        if (err) return reject(err);
        resolve(result.affectedRows);
      });
    });
  },

  // Cập nhật tổng tiền
  updateTotalAmount: (id, totalAmount) => {
    return new Promise((resolve, reject) => {
      const sql = "UPDATE bookings SET total_amount = ? WHERE id = ?";
      db.query(sql, [totalAmount, id], (err, result) => {
        if (err) return reject(err);
        resolve(result.affectedRows);
      });
    });
  },

  // Cập nhật toàn bộ booking
  update: (id, data) => {
    return new Promise((resolve, reject) => {
      const sql = `UPDATE bookings SET 
        owner_name = ?, phone = ?, email = ?, car = ?, license_plate = ?, 
        appointment_date = ?, notes = ?, total_amount = ?, status = ?
        WHERE id = ?`;
      db.query(
        sql,
        [
          data.owner_name,
          data.phone,
          data.email,
          data.car,
          data.license_plate || null,
          data.appointment_date,
          data.notes || null,
          data.total_amount || 0,
          data.status || 'pending',
          id
        ],
        (err, result) => {
          if (err) return reject(err);
          resolve(result.affectedRows);
        }
      );
    });
  },

  // Xóa booking
  delete: (id) => {
    return new Promise((resolve, reject) => {
      const sql = "DELETE FROM bookings WHERE id = ?";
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
        SELECT 
          status,
          COUNT(*) as count 
        FROM bookings 
        GROUP BY status
      `;
      db.query(sql, (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  // Lấy bookings gần đây
  getRecent: (limit = 5) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT b.*, u.name as user_name
        FROM bookings b
        LEFT JOIN users u ON b.user_id = u.id
        ORDER BY b.created_at DESC 
        LIMIT ?
      `;
      db.query(sql, [limit], (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  // Thống kê theo tháng
  getMonthlyStats: (year) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          MONTH(created_at) as month,
          COUNT(*) as count,
          SUM(total_amount) as revenue
        FROM bookings 
        WHERE YEAR(created_at) = ? AND status != 'cancelled'
        GROUP BY MONTH(created_at)
        ORDER BY month
      `;
      db.query(sql, [year], (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  // Kiểm tra slot có trống không
  checkSlotAvailable: (appointmentDate) => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT COUNT(*) as count 
        FROM bookings 
        WHERE DATE(appointment_date) = DATE(?)
        AND HOUR(appointment_date) = HOUR(?)
        AND status NOT IN ('cancelled', 'completed')
      `;
      db.query(sql, [appointmentDate, appointmentDate], (err, results) => {
        if (err) return reject(err);
        // Giả sử mỗi slot chỉ nhận tối đa 3 xe
        resolve(results[0].count < 3);
      });
    });
  }
};

export default Booking;
