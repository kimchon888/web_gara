import db from "../config/db.js";

// ================== GET STATS ==================
export const getStats = async (req, res) => {
  try {
    const usersCount = await queryOne("SELECT COUNT(*) count FROM users");
    const bookingsCount = await queryOne("SELECT COUNT(*) count FROM bookings");
    const maintenanceCount = await queryOne("SELECT COUNT(*) count FROM maintenance_records");

    const bookingsByStatus = await queryAll(
      "SELECT status, COUNT(*) count FROM bookings GROUP BY status"
    );

    const maintenanceByStatus = await queryAll(
      "SELECT status, COUNT(*) count FROM maintenance_records GROUP BY status"
    );

    const totalRevenue = await queryOne(`
      SELECT COALESCE(SUM(actual_cost),0) total
      FROM maintenance_records
      WHERE status = 'completed'
    `);

    const recentBookings = await queryAll(
      "SELECT * FROM bookings ORDER BY created_at DESC LIMIT 5"
    );

    const recentMaintenance = await queryAll(
      "SELECT * FROM maintenance_records ORDER BY created_at DESC LIMIT 5"
    );

    res.json({
      summary: {
        totalUsers: usersCount.count,
        totalBookings: bookingsCount.count,
        totalMaintenance: maintenanceCount.count,
        totalRevenue: Number(totalRevenue.total).toFixed(2),
      },
      bookingsByStatus,
      maintenanceByStatus,
      recentBookings,
      recentMaintenance,
    });
  } catch (error) {
    console.error("❌ Lỗi getStats:", error);
    res.status(500).json({ error: error.message });
  }
};

// ================== MONTHLY STATS ==================
export const getMonthlyStats = async (req, res) => {
  try {
    const year = req.query.year || new Date().getFullYear();

    const bookingsByMonth = await queryAll(
      `
      SELECT MONTH(created_at) month, COUNT(*) count
      FROM bookings
      WHERE YEAR(created_at) = ?
      GROUP BY MONTH(created_at)
      ORDER BY month
      `,
      [year]
    );

    const revenueByMonth = await queryAll(
      `
      SELECT MONTH(created_at) month,
             COALESCE(SUM(actual_cost),0) total
      FROM maintenance_records
      WHERE YEAR(created_at) = ?
        AND status = 'completed'
      GROUP BY MONTH(created_at)
      ORDER BY month
      `,
      [year]
    );

    res.json({ year, bookingsByMonth, revenueByMonth });
  } catch (error) {
    console.error("❌ Lỗi getMonthlyStats:", error);
    res.status(500).json({ error: error.message });
  }
};

// ================== HELPERS ==================
const queryOne = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.query(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows[0]);
    });
  });

const queryAll = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.query(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
