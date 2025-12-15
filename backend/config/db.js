// config/db.js
import mysql from "mysql2";
import dotenv from "dotenv";
dotenv.config();

// ✅ Dùng connection pool thay vì single connection
const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  port: process.env.DB_PORT || 3306,
  password: process.env.DB_PASS || "",
  database: process.env.DB_NAME,
  connectionLimit: 10, // số kết nối tối đa
  waitForConnections: true,
  queueLimit: 0
});

db.getConnection((err, connection) => {
  if (err) {
    console.error("❌ Lỗi kết nối MySQL:", err);
  } else {
    console.log("✅ Kết nối MySQL thành công!");
    connection.release();
  }
});

// ✅ Tạo bảng users nếu chưa có
const createUserTable = `
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`;

db.query(createUserTable, (err) => {
  if (err) {
    console.error("❌ Lỗi tạo bảng users:", err);
  } else {
    console.log("✅ Bảng users sẵn sàng!");
  }
});

// ✅ Tạo bảng bookings nếu chưa có
const createBookingTable = `
CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  owner_name VARCHAR(100) NOT NULL,
  owner_email VARCHAR(100),
  phone VARCHAR(20) NOT NULL,
  car VARCHAR(100) NOT NULL,
  date DATE NOT NULL,
  status VARCHAR(50) DEFAULT 'Chờ xử lý',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`;

db.query(createBookingTable, (err) => {
  if (err) {
    console.error("❌ Lỗi tạo bảng bookings:", err);
  } else {
    console.log("✅ Bảng bookings sẵn sàng!");
  }
});

// ✅ Tạo bảng maintenance_records nếu chưa có
const createMaintenanceTable = `
CREATE TABLE IF NOT EXISTS maintenance_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT,
  car VARCHAR(100) NOT NULL,
  owner_name VARCHAR(100) NOT NULL,
  owner_email VARCHAR(100),
  phone VARCHAR(20) NOT NULL,
  description TEXT,
  date DATETIME NOT NULL,
  cost DECIMAL(10,2) DEFAULT 0,
  status ENUM('Đã hoàn thành', 'Đang xử lý', 'Đã hủy') DEFAULT 'Đang xử lý',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);
`;

db.query(createMaintenanceTable, (err) => {
  if (err) {
    console.error("❌ Lỗi tạo bảng maintenance_records:", err);
  } else {
    console.log("✅ Bảng maintenance_records sẵn sàng!");
  }
});

export default db;
