# 🚗 Hệ Thống Quản Lý & Đặt Lịch Bảo Dưỡng Xe

Ứng dụng web quản lý gara với các tính năng đặt lịch bảo dưỡng xe, quản lý khách hàng và theo dõi lịch sử bảo dưỡng.

## ✨ Tính năng chính

### Dành cho Người dùng
- ✅ Đăng ký/Đăng nhập tài khoản
- 📅 Đặt lịch bảo dưỡng xe trực tuyến
- 📋 Xem lịch hẹn của mình
- 🔔 Theo dõi trạng thái đặt lịch

### Dành cho Admin
- 📊 Dashboard thống kê tổng quan
- 👥 Quản lý người dùng
- 📅 Quản lý đặt lịch (duyệt/từ chối)
- 🔧 Quản lý lịch sử bảo dưỡng
- 💰 Theo dõi doanh thu

## 🛠️ Công nghệ sử dụng

### Backend
- **Node.js** + **Express.js** - REST API
- **MySQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### Frontend
- **React** - UI Library
- **React Router** - Routing
- **Axios** - HTTP Client
- **Tailwind CSS** - Styling
- **Vite** - Build tool

## 📋 Yêu cầu hệ thống

- Node.js >= 16.x
- MySQL >= 5.7
- npm hoặc yarn

## 🚀 Hướng dẫn cài đặt

### 1. Clone repository

```bash
git clone <repository-url>
cd web_gara
```

### 2. Cài đặt Backend

```bash
cd backend
npm install
```

Tạo file `.env`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PORT=3306
DB_PASS=your_password
DB_NAME=web_gara
JWT_SECRET=your_secret_key_here
```

### 3. Thiết lập Database

Chạy script SQL để tạo database và bảng:

```bash
mysql -u root -p < backend/database/init.sql
```

Hoặc import trực tiếp vào MySQL:

```sql
mysql -u root -p
source backend/database/init.sql
```

### 4. Cài đặt Frontend

```bash
cd ../frontend
npm install
```

### 5. Chạy ứng dụng

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Ứng dụng sẽ chạy tại:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## 👤 Tài khoản demo

### Admin
- Email: `admin@gara.com`
- Password: `admin123`

### User
- Email: `nguyenvana@gmail.com`
- Password: `user123`

## 📁 Cấu trúc thư mục

```
web_gara/
├── backend/
│   ├── config/
│   │   └── db.js              # Database configuration
│   ├── controllers/
│   │   ├── bookingController.js
│   │   ├── maintenanceController.js
│   │   ├── statsController.js
│   │   └── userController.js
│   ├── models/
│   │   ├── Booking.js
│   │   ├── Maintenance.js
│   │   └── User.js
│   ├── routes/
│   │   ├── bookingRoutes.js
│   │   ├── maintenanceRoutes.js
│   │   ├── statsRoutes.js
│   │   └── userRoutes.js
│   ├── middleware/
│   │   └── auth.js            # JWT verification & role check
│   ├── database/
│   │   └── init.sql           # Database schema & seed data
│   ├── server.js
│   ├── package.json
│   └── .env
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Booking.jsx
    │   │   ├── MyAppointments.jsx
    │   │   ├── Dashboard.jsx
    │   │   └── Maintenance.jsx
    │   ├── App.jsx
    │   └── main.jsx
    ├── package.json
    └── vite.config.js
```

## 🔌 API Endpoints

### Authentication
- `POST /api/users/register` - Đăng ký tài khoản
- `POST /api/users/login` - Đăng nhập
- `GET /api/users/me` - Lấy thông tin user hiện tại (Protected)

### Bookings
- `POST /api/bookings` - Tạo đặt lịch mới (Protected)
- `GET /api/bookings/my` - Lấy đặt lịch của user (Protected)
- `GET /api/bookings` - Lấy tất cả đặt lịch (Admin)
- `PUT /api/bookings/:id` - Cập nhật trạng thái (Admin)
- `DELETE /api/bookings/:id` - Xóa đặt lịch (Admin)

### Maintenance
- `GET /api/maintenance/my/records` - Lấy lịch sử bảo dưỡng (Protected)
- `GET /api/maintenance` - Lấy tất cả bảo dưỡng (Admin)
- `POST /api/maintenance` - Tạo bản ghi bảo dưỡng (Admin)
- `PUT /api/maintenance/:id` - Cập nhật bảo dưỡng (Admin)
- `PATCH /api/maintenance/:id/status` - Cập nhật trạng thái (Admin)
- `DELETE /api/maintenance/:id` - Xóa bản ghi (Admin)

### Statistics (Admin Only)
- `GET /api/stats` - Lấy thống kê tổng quan
- `GET /api/stats/monthly` - Lấy thống kê theo tháng

## 🔐 Authentication

Hệ thống sử dụng JWT (JSON Web Token) để xác thực:

1. User đăng nhập → nhận token
2. Token được lưu trong localStorage
3. Mọi request sau đó gửi token trong header:
   ```
   Authorization: Bearer <token>
   ```

## 🎨 Screenshots

### Trang chủ
![Home Page](screenshots/home.png)

### Dashboard Admin
![Dashboard](screenshots/dashboard.png)

### Đặt lịch
![Booking](screenshots/booking.png)

## 🐛 Troubleshooting

### Lỗi kết nối database
```
Error: ER_ACCESS_DENIED_ERROR
```
**Giải pháp:** Kiểm tra lại username, password trong file `.env`

### Lỗi CORS
```
Access to XMLHttpRequest has been blocked by CORS policy
```
**Giải pháp:** Đảm bảo backend đang chạy và CORS đã được cấu hình đúng trong `server.js`

### Lỗi JWT
```
Token không hợp lệ
```
**Giải pháp:** Đăng xuất và đăng nhập lại

## 📝 License

MIT License

## 👨‍💻 Tác giả

Được phát triển bởi [Tên của bạn]

## 🤝 Đóng góp

Mọi đóng góp đều được hoan nghênh! Hãy tạo Pull Request hoặc Issues.

## 📞 Liên hệ

- Email: your.email@example.com
- GitHub: @yourusername
