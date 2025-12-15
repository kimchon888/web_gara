#!/bin/bash

# Script để setup database cho web_gara

echo "🚀 Bắt đầu setup database..."

# Kiểm tra MySQL có đang chạy không
if ! command -v mysql &> /dev/null; then
    echo "❌ MySQL chưa được cài đặt. Vui lòng cài đặt MySQL trước."
    exit 1
fi

# Nhập thông tin database
read -p "Nhập MySQL username (default: root): " DB_USER
DB_USER=${DB_USER:-root}

read -sp "Nhập MySQL password: " DB_PASS
echo

read -p "Nhập tên database (default: web_gara): " DB_NAME
DB_NAME=${DB_NAME:-web_gara}

# Import database
echo "📦 Đang import database..."
mysql -u "$DB_USER" -p"$DB_PASS" < backend/database/init.sql

if [ $? -eq 0 ]; then
    echo "✅ Setup database thành công!"
    echo ""
    echo "📋 Thông tin database:"
    echo "   - Database: $DB_NAME"
    echo "   - User: $DB_USER"
    echo ""
    echo "🔑 Tài khoản demo:"
    echo "   Admin - Email: admin@gara.com | Password: admin123"
    echo "   User  - Email: nguyenvana@gmail.com | Password: user123"
    echo ""
    echo "📝 Nhớ cập nhật file .env trong thư mục backend:"
    echo "   DB_USER=$DB_USER"
    echo "   DB_NAME=$DB_NAME"
else
    echo "❌ Lỗi khi setup database!"
    exit 1
fi
