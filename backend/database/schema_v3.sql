-- ============================================
-- DATABASE SCHEMA - WEB QUẢN LÝ GARAGE
-- Version 3.0 - LOGIC CHUẨN
-- ============================================

-- Tạo database
CREATE DATABASE IF NOT EXISTS web_gara CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE web_gara;

-- Drop existing tables (nếu muốn reset)
DROP TABLE IF EXISTS booking_services;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS maintenance_records;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS services;
DROP TABLE IF EXISTS users;

-- ============================================
-- TABLE: users - Người dùng
-- ============================================
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role ENUM('user', 'admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLE: services - Dịch vụ
-- ============================================
CREATE TABLE services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  duration INT DEFAULT 60 COMMENT 'Thời gian dự kiến (phút)',
  category ENUM('maintenance', 'repair', 'inspection', 'washing') DEFAULT 'maintenance',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_category (category),
  INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLE: bookings - Đặt lịch (Orders)
-- ============================================
CREATE TABLE bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  owner_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(100) NOT NULL,
  car VARCHAR(100) NOT NULL COMMENT 'Model xe + năm',
  license_plate VARCHAR(20) COMMENT 'Biển số xe',
  appointment_date DATETIME NOT NULL,
  notes TEXT COMMENT 'Ghi chú từ khách hàng',
  total_amount DECIMAL(10,2) DEFAULT 0 COMMENT 'Tổng tiền từ services',
  status ENUM('pending', 'confirmed', 'in_service', 'completed', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user (user_id),
  INDEX idx_email (email),
  INDEX idx_status (status),
  INDEX idx_appointment (appointment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLE: booking_services - Services trong booking (Order Items)
-- ============================================
CREATE TABLE booking_services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  service_id INT NOT NULL,
  service_name VARCHAR(200) NOT NULL COMMENT 'Lưu tên để không bị ảnh hưởng khi service thay đổi',
  service_price DECIMAL(10,2) NOT NULL COMMENT 'Lưu giá tại thời điểm đặt',
  quantity INT DEFAULT 1,
  subtotal DECIMAL(10,2) NOT NULL COMMENT 'service_price * quantity',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE RESTRICT,
  INDEX idx_booking (booking_id),
  INDEX idx_service (service_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLE: maintenance_records - Lịch sử bảo trì (Service Records)
-- ============================================
CREATE TABLE maintenance_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  user_id INT NOT NULL,
  car VARCHAR(100) NOT NULL,
  license_plate VARCHAR(20),
  description TEXT NOT NULL COMMENT 'Mô tả công việc đã làm',
  mechanic_notes TEXT COMMENT 'Ghi chú của thợ',
  actual_cost DECIMAL(10,2) DEFAULT 0 COMMENT 'Chi phí thực tế (có thể khác total_amount nếu phát sinh)',
  started_at DATETIME COMMENT 'Thời gian bắt đầu',
  completed_at DATETIME COMMENT 'Thời gian hoàn thành',
  status ENUM('pending', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_booking (booking_id),
  INDEX idx_user (user_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TABLE: payments - Thanh toán
-- ============================================
CREATE TABLE payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  maintenance_id INT,
  user_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  payment_method ENUM('cash', 'bank_transfer', 'vnpay', 'momo', 'zalopay') DEFAULT 'cash',
  payment_status ENUM('pending', 'processing', 'completed', 'failed', 'refunded') DEFAULT 'pending',
  transaction_id VARCHAR(100) COMMENT 'Mã giao dịch từ payment gateway',
  paid_at DATETIME COMMENT 'Thời gian thanh toán thành công',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  FOREIGN KEY (maintenance_id) REFERENCES maintenance_records(id) ON DELETE SET NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_booking (booking_id),
  INDEX idx_maintenance (maintenance_id),
  INDEX idx_user (user_id),
  INDEX idx_status (payment_status),
  INDEX idx_method (payment_method)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- SEED DATA
-- ============================================

-- 1. Users (Admin và test users)
INSERT INTO users (name, email, password, phone, role) VALUES
('Admin Garage', 'admin@garage.com', '$2b$10$m/SOwupkRBn4QEzHoCqDBuI3s1mkQj0swaNsn6cvH8w4hzyexbwve', '0900000000', 'admin'),
('Nguyễn Văn An', 'nguyenvana@gmail.com', '$2b$10$zzApcupNS12X4FR7qTIrluE6rvYHkSLPP/R59Nl/GfrlZOm41uRmi', '0901234567', 'user'),
('Trần Thị Bình', 'tranthib@gmail.com', '$2b$10$zzApcupNS12X4FR7qTIrluE6rvYHkSLPP/R59Nl/GfrlZOm41uRmi', '0912345678', 'user');

-- 2. Services (15 dịch vụ)
INSERT INTO services (name, description, price, duration, category) VALUES
-- Bảo dưỡng
('Thay dầu động cơ', 'Thay dầu máy + lọc dầu cao cấp', 350000, 30, 'maintenance'),
('Bảo dưỡng 5,000km', 'Kiểm tra tổng quát + thay dầu', 500000, 45, 'maintenance'),
('Bảo dưỡng 10,000km', 'Kiểm tra chi tiết + thay dầu + lọc', 800000, 60, 'maintenance'),
('Thay má phanh', 'Thay má phanh trước hoặc sau', 600000, 45, 'maintenance'),
('Thay lốp xe', 'Thay lốp + cân bằng (1 lốp)', 150000, 20, 'maintenance'),

-- Sửa chữa
('Sửa hệ thống điện', 'Kiểm tra và sửa hệ thống điện', 400000, 90, 'repair'),
('Sửa hệ thống phanh', 'Sửa chữa hệ thống phanh', 700000, 120, 'repair'),
('Sửa động cơ', 'Sửa chữa động cơ (giá cơ bản)', 1500000, 240, 'repair'),
('Sửa hộp số', 'Sửa chữa hộp số', 2000000, 300, 'repair'),

-- Kiểm tra
('Kiểm tra tổng quát', 'Kiểm tra toàn bộ xe', 200000, 30, 'inspection'),
('Kiểm tra định kỳ', 'Kiểm tra theo lịch bảo dưỡng', 250000, 45, 'inspection'),
('Đăng kiểm', 'Kiểm tra chuẩn bị đăng kiểm', 300000, 60, 'inspection'),

-- Rửa xe
('Rửa xe thường', 'Rửa ngoài + hút bụi nội thất', 80000, 20, 'washing'),
('Rửa xe + đánh bóng', 'Rửa xe + đánh bóng sơn', 200000, 45, 'washing'),
('Vệ sinh nội thất cao cấp', 'Vệ sinh sâu nội thất + khử mùi', 350000, 60, 'washing');

-- 3. Sample Bookings
INSERT INTO bookings (user_id, owner_name, phone, email, car, license_plate, appointment_date, notes, total_amount, status) VALUES
(2, 'Nguyễn Văn An', '0901234567', 'nguyenvana@gmail.com', 'Honda City 2020', '30A-12345', '2025-12-05 09:00:00', 'Xe kêu động cơ', 850000, 'confirmed'),
(3, 'Trần Thị Bình', '0912345678', 'tranthib@gmail.com', 'Toyota Vios 2019', '29B-67890', '2025-12-10 14:00:00', 'Bảo dưỡng định kỳ', 800000, 'pending');

-- 4. Booking Services (Items trong mỗi booking)
INSERT INTO booking_services (booking_id, service_id, service_name, service_price, quantity, subtotal) VALUES
-- Booking 1: Thay dầu + Kiểm tra tổng quát
(1, 1, 'Thay dầu động cơ', 350000, 1, 350000),
(1, 3, 'Bảo dưỡng 10,000km', 800000, 1, 800000),
-- Booking 2: Bảo dưỡng 10,000km
(2, 3, 'Bảo dưỡng 10,000km', 800000, 1, 800000);

-- 5. Sample Maintenance Records
INSERT INTO maintenance_records (booking_id, user_id, car, license_plate, description, mechanic_notes, actual_cost, started_at, completed_at, status) VALUES
(1, 2, 'Honda City 2020', '30A-12345', 'Thay dầu động cơ, bảo dưỡng định kỳ 10,000km', 'Đã kiểm tra toàn bộ, xe hoạt động tốt', 850000, '2025-12-05 09:00:00', '2025-12-05 11:30:00', 'completed');

-- 6. Sample Payments
INSERT INTO payments (booking_id, maintenance_id, user_id, amount, payment_method, payment_status, paid_at) VALUES
(1, 1, 2, 850000, 'cash', 'completed', '2025-12-05 11:30:00');

-- ============================================
-- VIEWS (Optional - để query dễ hơn)
-- ============================================

-- View: Bookings với services
CREATE OR REPLACE VIEW v_bookings_detail AS
SELECT 
    b.id,
    b.user_id,
    u.name as user_name,
    u.email as user_email,
    b.owner_name,
    b.phone,
    b.car,
    b.license_plate,
    b.appointment_date,
    b.total_amount,
    b.status,
    b.created_at,
    GROUP_CONCAT(CONCAT(bs.service_name, ' (', FORMAT(bs.service_price, 0), '₫)') SEPARATOR ', ') as services_list
FROM bookings b
JOIN users u ON b.user_id = u.id
LEFT JOIN booking_services bs ON b.id = bs.booking_id
GROUP BY b.id;

-- ============================================
-- SUCCESS MESSAGE
-- ============================================
SELECT '✅ Database schema đã được tạo thành công!' AS message;
SELECT '📊 Thống kê:' AS '';
SELECT 
    (SELECT COUNT(*) FROM users) as total_users,
    (SELECT COUNT(*) FROM services) as total_services,
    (SELECT COUNT(*) FROM bookings) as total_bookings,
    (SELECT COUNT(*) FROM maintenance_records) as total_maintenance,
    (SELECT COUNT(*) FROM payments) as total_payments;

SELECT SUM(actual_cost) as total FROM maintenance_records WHERE status = 'completed';
