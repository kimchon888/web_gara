# 🚀 Hướng dẫn chạy nhanh

## 1. Cài đặt dependencies

```bash
# Root directory
cd web_gara

# Install backend
cd backend
npm install

# Install frontend
cd ../frontend
npm install
```

## 2. Setup Database

### Cách 1: Tự động (Linux/Mac)
```bash
chmod +x setup-db.sh
./setup-db.sh
```

### Cách 2: Thủ công
```bash
# Mở MySQL
mysql -u root -p

# Chạy script
source backend/database/init.sql
# hoặc
mysql -u root -p < backend/database/init.sql
```

## 3. Cấu hình Environment

Tạo file `backend/.env`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PORT=3306
DB_PASS=your_password_here
DB_NAME=web_gara
JWT_SECRET=your_secret_key_here_change_in_production
```

## 4. Chạy ứng dụng

### Terminal 1 - Backend
```bash
cd backend
npm run dev
```
Backend chạy tại: http://localhost:5000

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```
Frontend chạy tại: http://localhost:5173

## 5. Đăng nhập

### Tài khoản Admin
```
Email: admin@gara.com
Password: admin123
```

### Tài khoản User
```
Email: nguyenvana@gmail.com
Password: user123
```

## 🔍 Kiểm tra

### Test Backend API
```bash
curl http://localhost:5000
# Kết quả: {"message":"🚗 Gara Management API is running!"}
```

### Test Database Connection
```bash
cd backend
node -e "require('./config/db.js')"
# Kết quả: ✅ Kết nối MySQL thành công!
```

## ⚠️ Lưu ý quan trọng

1. **Database**: Đảm bảo MySQL đang chạy
2. **Port**: Frontend (5173) và Backend (5000) không bị conflict
3. **Node version**: Yêu cầu Node.js >= 16.x
4. **Password**: Đổi JWT_SECRET trong production

## 🐛 Troubleshooting

### Lỗi kết nối database
```bash
# Kiểm tra MySQL đang chạy
sudo systemctl status mysql    # Linux
brew services list             # Mac

# Restart MySQL
sudo systemctl restart mysql   # Linux
brew services restart mysql    # Mac
```

### Lỗi port đã được sử dụng
```bash
# Tìm process đang dùng port
lsof -i :5000    # Backend
lsof -i :5173    # Frontend

# Kill process
kill -9 <PID>
```

### Lỗi JWT Token
- Xóa localStorage và đăng nhập lại
- Kiểm tra JWT_SECRET trong .env

## 📚 Tài liệu thêm

- API Documentation: `backend/API_DOCUMENTATION.md`
- README chính: `README.md`

## 🎉 Hoàn tất!

Bây giờ bạn có thể:
- ✅ Đăng ký/Đăng nhập
- ✅ Đặt lịch bảo dưỡng (User)
- ✅ Xem lịch hẹn của mình (User)
- ✅ Quản lý toàn bộ hệ thống (Admin)
- ✅ Xem thống kê dashboard (Admin)
