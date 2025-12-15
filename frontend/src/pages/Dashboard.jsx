import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_URL}/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(res.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải thống kê...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">📊</div>
          <p className="text-red-600 text-lg">Không thể tải dữ liệu thống kê</p>
          <button
            onClick={fetchStats}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Tổng người dùng",
      value: stats.summary.totalUsers,
      icon: "👥",
      gradient: "from-blue-500 to-blue-600",
      change: "+12%",
    },
    {
      title: "Tổng đặt lịch",
      value: stats.summary.totalBookings,
      icon: "📅",
      gradient: "from-green-500 to-green-600",
      change: "+8%",
    },
    {
      title: "Tổng bảo dưỡng",
      value: stats.summary.totalMaintenance,
      icon: "🔧",
      gradient: "from-purple-500 to-purple-600",
      change: "+15%",
    },
    {
      title: "Doanh thu",
      value: `${Number(stats.summary.totalRevenue).toLocaleString()}đ`,
      icon: "💰",
      gradient: "from-orange-500 to-orange-600",
      change: "+23%",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">📊 Dashboard</h1>
              <p className="text-gray-500 mt-1">Tổng quan hệ thống quản lý gara</p>
            </div>
            <div className="flex gap-3">
              <Link
                to="/admin/bookings"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Quản lý đặt lịch
              </Link>
              <Link
                to="/admin/services"
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                Quản lý dịch vụ
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((card, index) => (
            <div
              key={index}
              className={`bg-gradient-to-br ${card.gradient} text-white p-6 rounded-2xl shadow-lg transform hover:scale-105 transition-all duration-300`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm font-medium">{card.title}</p>
                  <p className="text-3xl font-bold mt-2">{card.value}</p>
                  <p className="text-white/70 text-xs mt-2">
                    <span className="text-green-300">{card.change}</span> so với tháng trước
                  </p>
                </div>
                <div className="text-5xl opacity-80">{card.icon}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Bookings by Status */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span>📋</span> Đặt lịch theo trạng thái
            </h2>
            <div className="space-y-4">
              {stats.bookingsByStatus && stats.bookingsByStatus.length > 0 ? (
                stats.bookingsByStatus.map((item, index) => {
                  const colors = [
                    "bg-yellow-500",
                    "bg-blue-500",
                    "bg-purple-500",
                    "bg-green-500",
                    "bg-red-500",
                  ];
                  const percentage =
                    stats.summary.totalBookings > 0
                      ? (item.count / stats.summary.totalBookings) * 100
                      : 0;
                  return (
                    <div key={index}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">{item.status}</span>
                        <span className="font-semibold">{item.count}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-3">
                        <div
                          className={`${colors[index % colors.length]} h-3 rounded-full transition-all duration-500`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-gray-500 text-center py-4">Chưa có dữ liệu</p>
              )}
            </div>
          </div>

          {/* Maintenance by Status */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span>🔧</span> Bảo dưỡng theo trạng thái
            </h2>
            <div className="space-y-4">
              {stats.maintenanceByStatus && stats.maintenanceByStatus.length > 0 ? (
                stats.maintenanceByStatus.map((item, index) => {
                  const colors = [
                    "bg-yellow-500",
                    "bg-purple-500",
                    "bg-green-500",
                    "bg-red-500",
                  ];
                  const percentage =
                    stats.summary.totalMaintenance > 0
                      ? (item.count / stats.summary.totalMaintenance) * 100
                      : 0;
                  return (
                    <div key={index}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">{item.status}</span>
                        <span className="font-semibold">{item.count}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-3">
                        <div
                          className={`${colors[index % colors.length]} h-3 rounded-full transition-all duration-500`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-gray-500 text-center py-4">Chưa có dữ liệu</p>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span>⚡</span> Thao tác nhanh
            </h2>
            <div className="space-y-3">
              <Link
                to="/maintenance"
                className="w-full flex items-center gap-3 p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition"
              >
                <span className="text-2xl">📅</span>
                <div>
                  <p className="font-medium text-gray-800">Quản lý đặt lịch</p>
                  <p className="text-sm text-gray-500">Xem và xử lý các đơn đặt lịch</p>
                </div>
              </Link>
              <Link
                to="/admin/services"
                className="w-full flex items-center gap-3 p-4 bg-green-50 rounded-xl hover:bg-green-100 transition"
              >
                <span className="text-2xl">🛠️</span>
                <div>
                  <p className="font-medium text-gray-800">Quản lý dịch vụ</p>
                  <p className="text-sm text-gray-500">Thêm, sửa, xóa dịch vụ</p>
                </div>
              </Link>
              <Link
                to="/admin/payments"
                className="w-full flex items-center gap-3 p-4 bg-orange-50 rounded-xl hover:bg-orange-100 transition"
              >
                <span className="text-2xl">💳</span>
                <div>
                  <p className="font-medium text-gray-800">Quản lý thanh toán</p>
                  <p className="text-sm text-gray-500">Xem và xác nhận thanh toán</p>
                </div>
              </Link>
              <Link
                to="/admin/users"
                className="w-full flex items-center gap-3 p-4 bg-purple-50 rounded-xl hover:bg-purple-100 transition"
              >
                <span className="text-2xl">👥</span>
                <div>
                  <p className="font-medium text-gray-800">Quản lý người dùng</p>
                  <p className="text-sm text-gray-500">Xem danh sách khách hàng</p>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Bookings */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <span>📅</span> Đặt lịch gần đây
              </h2>
              <Link
                to="/maintenance"
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Xem tất cả →
              </Link>
            </div>
            <div className="space-y-3">
              {stats.recentBookings && stats.recentBookings.length > 0 ? (
                stats.recentBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition"
                  >
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-2xl">
                      🚗
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{booking.owner_name}</p>
                      <p className="text-sm text-gray-500">
                        {booking.car} •{" "}
                        {new Date(booking.appointment_date || booking.created_at).toLocaleDateString("vi-VN")}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        booking.status === "pending" || booking.status === "Chờ duyệt"
                          ? "bg-yellow-100 text-yellow-700"
                          : booking.status === "confirmed" || booking.status === "Đã xác nhận"
                          ? "bg-blue-100 text-blue-700"
                          : booking.status === "completed" || booking.status === "Đã hoàn thành"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-4xl mb-2">📅</div>
                  <p>Chưa có đặt lịch nào</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Maintenance */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <span>🔧</span> Bảo dưỡng gần đây
              </h2>
              <Link
                to="/maintenance"
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Xem tất cả →
              </Link>
            </div>
            <div className="space-y-3">
              {stats.recentMaintenance && stats.recentMaintenance.length > 0 ? (
                stats.recentMaintenance.map((maint) => (
                  <div
                    key={maint.id}
                    className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition"
                  >
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-2xl">
                      🔧
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">
                        {maint.owner_name || maint.user_name || "Khách hàng"}
                      </p>
                      <p className="text-sm text-gray-500">
                        {maint.car} •{" "}
                        <span className="text-green-600 font-medium">
                          {Number(maint.actual_cost || maint.cost || 0).toLocaleString()}đ
                        </span>
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        maint.status === "completed" || maint.status === "Đã hoàn thành"
                          ? "bg-green-100 text-green-700"
                          : maint.status === "in_progress" || maint.status === "Đang xử lý"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {maint.status}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-4xl mb-2">🔧</div>
                  <p>Chưa có bảo dưỡng nào</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
  