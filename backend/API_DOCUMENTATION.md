# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication

Tất cả các endpoint yêu cầu authentication (trừ register và login) phải gửi JWT token trong header:

```
Authorization: Bearer <your_token_here>
```

---

## Users API

### 1. Register User
**POST** `/users/register`

**Body:**
```json
{
  "name": "Nguyễn Văn A",
  "email": "nguyenvana@gmail.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Đăng ký thành công!",
  "user": {
    "id": 1,
    "name": "Nguyễn Văn A",
    "email": "nguyenvana@gmail.com",
    "role": "user"
  }
}
```

### 2. Login
**POST** `/users/login`

**Body:**
```json
{
  "email": "admin@gara.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "message": "Đăng nhập thành công!",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "Admin",
    "email": "admin@gara.com",
    "role": "admin"
  }
}
```

### 3. Get Current User
**GET** `/users/me` 🔒

**Response:**
```json
{
  "id": 1,
  "name": "Admin",
  "email": "admin@gara.com",
  "role": "admin",
  "created_at": "2025-11-29T10:00:00.000Z"
}
```

### 4. Get All Users
**GET** `/users` 🔒 **Admin Only**

**Response:**
```json
[
  {
    "id": 1,
    "name": "Admin",
    "email": "admin@gara.com",
    "role": "admin",
    "created_at": "2025-11-29T10:00:00.000Z"
  }
]
```

---

## Bookings API

### 1. Create Booking
**POST** `/bookings` 🔒

**Body:**
```json
{
  "phone": "0901234567",
  "car": "Honda City",
  "date": "2025-12-05"
}
```

**Response:**
```json
{
  "message": "Đặt lịch thành công!",
  "booking": {
    "id": 1,
    "owner_name": "Nguyễn Văn A",
    "owner_email": "nguyenvana@gmail.com",
    "phone": "0901234567",
    "car": "Honda City",
    "date": "2025-12-05",
    "status": "Chờ duyệt"
  }
}
```

### 2. Get My Bookings
**GET** `/bookings/my` 🔒

**Response:**
```json
[
  {
    "id": 1,
    "owner_name": "Nguyễn Văn A",
    "owner_email": "nguyenvana@gmail.com",
    "phone": "0901234567",
    "car": "Honda City",
    "date": "2025-12-05",
    "status": "Chờ duyệt",
    "created_at": "2025-11-29T10:00:00.000Z"
  }
]
```

### 3. Get All Bookings
**GET** `/bookings` 🔒 **Admin Only**

### 4. Update Booking Status
**PUT** `/bookings/:id` 🔒 **Admin Only**

**Body:**
```json
{
  "status": "Đã xác nhận"
}
```

Valid statuses: `Chờ duyệt`, `Đã xác nhận`, `Đang xử lý`, `Đã hoàn thành`, `Đã hủy`

### 5. Delete Booking
**DELETE** `/bookings/:id` 🔒 **Admin Only**

---

## Maintenance API

### 1. Get My Maintenance Records
**GET** `/maintenance/my/records` 🔒

**Response:**
```json
[
  {
    "id": 1,
    "booking_id": 2,
    "car": "Honda City",
    "owner_name": "Nguyễn Văn A",
    "owner_email": "nguyenvana@gmail.com",
    "phone": "0901234567",
    "description": "Bảo dưỡng định kỳ 10,000km",
    "date": "2025-12-05T09:00:00.000Z",
    "cost": 800000,
    "status": "Đang xử lý",
    "created_at": "2025-11-29T10:00:00.000Z"
  }
]
```

### 2. Get All Maintenance Records
**GET** `/maintenance` 🔒 **Admin Only**

### 3. Create Maintenance Record
**POST** `/maintenance` 🔒 **Admin Only**

**Body:**
```json
{
  "booking_id": 1,
  "car": "Honda City",
  "owner_name": "Nguyễn Văn A",
  "owner_email": "nguyenvana@gmail.com",
  "phone": "0901234567",
  "description": "Thay dầu máy và kiểm tra tổng quát",
  "date": "2025-12-05T09:00:00",
  "cost": 500000,
  "status": "Đang xử lý"
}
```

### 4. Update Maintenance
**PUT** `/maintenance/:id` 🔒 **Admin Only**

### 5. Update Maintenance Status
**PATCH** `/maintenance/:id/status` 🔒 **Admin Only**

**Body:**
```json
{
  "status": "Đã hoàn thành"
}
```

Valid statuses: `Đang xử lý`, `Đã hoàn thành`, `Đã hủy`

### 6. Delete Maintenance
**DELETE** `/maintenance/:id` 🔒 **Admin Only**

---

## Statistics API

### 1. Get Overview Stats
**GET** `/stats` 🔒 **Admin Only**

**Response:**
```json
{
  "summary": {
    "totalUsers": 10,
    "totalBookings": 25,
    "totalMaintenance": 15,
    "totalRevenue": "12500000.00"
  },
  "bookingsByStatus": [
    { "status": "Chờ duyệt", "count": 5 },
    { "status": "Đã xác nhận", "count": 10 },
    { "status": "Đã hoàn thành", "count": 8 }
  ],
  "maintenanceByStatus": [
    { "status": "Đang xử lý", "count": 7 },
    { "status": "Đã hoàn thành", "count": 8 }
  ],
  "recentBookings": [...],
  "recentMaintenance": [...]
}
```

### 2. Get Monthly Stats
**GET** `/stats/monthly?year=2025` 🔒 **Admin Only**

**Query Parameters:**
- `year` (optional): Năm cần lấy thống kê (default: năm hiện tại)

**Response:**
```json
{
  "year": 2025,
  "bookingsByMonth": [
    { "month": 1, "count": 10 },
    { "month": 2, "count": 15 }
  ],
  "revenueByMonth": [
    { "month": 1, "total": 5000000 },
    { "month": 2, "total": 7500000 }
  ]
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "message": "Vui lòng nhập đầy đủ thông tin"
}
```

### 401 Unauthorized
```json
{
  "message": "Token không tồn tại"
}
```

### 403 Forbidden
```json
{
  "message": "Bạn không có quyền truy cập"
}
```

### 404 Not Found
```json
{
  "message": "Không tìm thấy"
}
```

### 500 Internal Server Error
```json
{
  "message": "Lỗi server",
  "error": "Error details..."
}
```

---

## Notes

- 🔒 = Requires authentication
- **Admin Only** = Requires admin role
- All dates should be in ISO 8601 format
- Token expires after 7 days
