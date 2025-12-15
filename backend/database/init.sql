-- ============================================
-- DATABASE INITIALIZATION FOR WEB_GARA
-- Hệ thống Quản lý & Đặt lịch Bảo dưỡng Xe
-- ============================================

-- Tạo database
CREATE DATABASE IF NOT EXISTS web_gara CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE web_gara;

-- ============================================
-- TABLE: users
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLE: bookings
-- ============================================
CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  owner_name VARCHAR(100) NOT NULL,
  owner_email VARCHAR(100),
  phone VARCHAR(20) NOT NULL,
  car VARCHAR(100) NOT NULL,
  date DATE NOT NULL,
  status VARCHAR(50) DEFAULT 'Chờ duyệt',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (owner_email),
  INDEX idx_status (status),
  INDEX idx_date (date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLE: maintenance_records
-- ============================================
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
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
  INDEX idx_email (owner_email),
  INDEX idx_status (status),
  INDEX idx_date (date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SEED DATA
-- ============================================

-- Thêm admin user (password: admin123, user123)
INSERT IGNORE INTO users (name, email, password, role) VALUES
('Admin', 'admin@gara.com', '$2b$10$m/SOwupkRBn4QEzHoCqDBuI3s1mkQj0swaNsn6cvH8w4hzyexbwve', 'admin'),
('Nguyễn Văn A', 'nguyenvana@gmail.com', '$2b$10$zzApcupNS12X4FR7qTIrluE6rvYHkSLPP/R59Nl/GfrlZOm41uRmi', 'user'),
('Trần Thị B', 'tranthib@gmail.com', '$2b$10$zzApcupNS12X4FR7qTIrluE6rvYHkSLPP/R59Nl/GfrlZOm41uRmi', 'user');

-- Thêm sample bookings
INSERT INTO bookings (owner_name, owner_email, phone, car, date, status) VALUES
('Nguyễn Văn A', 'nguyenvana@gmail.com', '0901234567', 'Honda City', '2025-12-05', 'Chờ duyệt'),
('Trần Thị B', 'tranthib@gmail.com', '0912345678', 'Toyota Vios', '2025-12-10', 'Đã xác nhận'),
('Lê Văn C', 'levanc@gmail.com', '0923456789', 'Mazda 3', '2025-12-15', 'Chờ duyệt');

-- Thêm sample maintenance records
INSERT INTO maintenance_records (booking_id, car, owner_name, owner_email, phone, description, date, cost, status) VALUES
(2, 'Toyota Vios', 'Trần Thị B', 'tranthib@gmail.com', '0912345678', 'Thay dầu máy và kiểm tra tổng quát', '2025-12-10 09:00:00', 500000, 'Đang xử lý'),
(NULL, 'Honda City', 'Nguyễn Văn A', 'nguyenvana@gmail.com', '0901234567', 'Bảo dưỡng định kỳ 10,000km', '2025-11-20 14:00:00', 800000, 'Đã hoàn thành');

-- ============================================
-- Hoàn tất
-- ============================================
SELECT 'Database web_gara đã được khởi tạo thành công!' AS message;
