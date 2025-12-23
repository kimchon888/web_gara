// frontend/src/pages/Maintenance.jsx
import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

const statusConfig = {
  "Chờ duyệt": { color: "bg-yellow-100 text-yellow-700", icon: "⏳" },
  "Đã xác nhận": { color: "bg-blue-100 text-blue-700", icon: "✓" },
  "Đang xử lý": { color: "bg-purple-100 text-purple-700", icon: "🔧" },
  "Đã hoàn thành": { color: "bg-green-100 text-green-700", icon: "✅" },
  "Đã hủy": { color: "bg-red-100 text-red-700", icon: "❌" },
};

function Maintenance() {
  const [activeTab, setActiveTab] = useState("bookings");
  const [bookings, setBookings] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [qrData, setQrData] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      const [bookingsRes, maintenanceRes] = await Promise.all([
        axios.get(`${API_URL}/bookings`, { headers }),
        axios.get(`${API_URL}/maintenance`, { headers }),
      ]);
      
      setBookings(bookingsRes.data);
      setMaintenance(maintenanceRes.data);
    } catch (err) {
      console.error("❌ Lỗi khi tải dữ liệu:", err);
      alert("Không thể tải dữ liệu!");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBooking = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa đặt lịch này không?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_URL}/bookings/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("✅ Xóa thành công!");
      fetchData();
    } catch (err) {
      console.error("❌ Lỗi khi xóa:", err);
      alert("Xóa thất bại!");
    }
  };

  const handleUpdateBookingStatus = async (id, status) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${API_URL}/bookings/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`✅ Đã cập nhật: ${status}`);
      fetchData();
    } catch (err) {
      console.error("❌ Lỗi khi cập nhật:", err);
      alert("Cập nhật thất bại!");
    }
  };

  const handleUpdateMaintenanceStatus = async (id, status) => {
    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `${API_URL}/maintenance/${id}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`✅ Đã cập nhật: ${status}`);
      fetchData();
    } catch (err) {
      console.error("❌ Lỗi khi cập nhật:", err);
      alert("Cập nhật thất bại!");
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString("vi-VN", {
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatTime = (dateStr) => {
    return new Date(dateStr).toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Filter logic
  const filteredBookings = bookings
    .filter((b) => filterStatus === "all" || b.status === filterStatus)
    .filter(
      (b) =>
        b.owner_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.car?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.phone?.includes(searchTerm)
    );

  const filteredMaintenance = maintenance
    .filter((m) => filterStatus === "all" || m.status === filterStatus)
    .filter(
      (m) =>
        m.owner_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.car?.toLowerCase().includes(searchTerm.toLowerCase())
    );

  // Stats
  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === "Chờ duyệt").length,
    confirmed: bookings.filter((b) => b.status === "Đã xác nhận").length,
    processing: bookings.filter((b) => b.status === "Đang xử lý").length,
    completed: bookings.filter((b) => b.status === "Đã hoàn thành").length,
  };

  const fetchQR = async (paymentId) => {
    const token = localStorage.getItem("token");
    const res = await axios.get(
      `${API_URL}/payments/${paymentId}/vietqr`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setQrData(res.data);
  };
  

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800">📋 Quản lý đặt lịch & Bảo dưỡng</h1>
          <p className="text-gray-600 mt-2">Xem và cập nhật trạng thái các lịch hẹn</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg text-2xl">📊</div>
              <div>
                <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
                <p className="text-gray-600 text-sm">Tổng</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-yellow-100 rounded-lg text-2xl">⏳</div>
              <div>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
                <p className="text-gray-600 text-sm">Chờ duyệt</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg text-2xl">✓</div>
              <div>
                <p className="text-2xl font-bold text-blue-600">{stats.confirmed}</p>
                <p className="text-gray-600 text-sm">Đã xác nhận</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 rounded-lg text-2xl">🔧</div>
              <div>
                <p className="text-2xl font-bold text-purple-600">{stats.processing}</p>
                <p className="text-gray-600 text-sm">Đang xử lý</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg text-2xl">✅</div>
              <div>
                <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
                <p className="text-gray-600 text-sm">Hoàn thành</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm p-1 mb-6 inline-flex">
          <button
            onClick={() => setActiveTab("bookings")}
            className={`px-6 py-3 rounded-lg font-medium transition ${
              activeTab === "bookings"
                ? "bg-blue-600 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            📅 Đặt lịch ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab("maintenance")}
            className={`px-6 py-3 rounded-lg font-medium transition ${
              activeTab === "maintenance"
                ? "bg-blue-600 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            🔧 Bảo dưỡng ({maintenance.length})
          </button>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
              <input
                type="text"
                placeholder="Tìm theo tên, xe, SĐT..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-400 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            <button
              onClick={() => setFilterStatus("all")}
              className={`px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
                filterStatus === "all"
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              Tất cả
            </button>
            {Object.entries(statusConfig).map(([status, config]) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-lg font-medium transition whitespace-nowrap flex items-center gap-1 ${
                  filterStatus === status
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-600 hover:bg-gray-100"
                }`}
              >
                {config.icon} {status}
              </button>
            ))}
          </div>
        </div>

        {/* Bookings Tab */}
        {activeTab === "bookings" && (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            {filteredBookings.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">📋</div>
                <p className="text-gray-500 text-lg">Chưa có đặt lịch nào</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">ID</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Khách hàng</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Xe</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Lịch hẹn</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Dịch vụ</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Trạng thái</th>
                      <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredBookings.map((booking) => {
                      const statusInfo = statusConfig[booking.status] || statusConfig["Chờ duyệt"];
                      return (
                        <tr key={booking.id} className="hover:bg-gray-50 transition">
                          <td className="px-6 py-4">
                            <span className="font-mono text-sm text-gray-600">#{booking.id}</span>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-medium text-gray-900">{booking.owner_name}</p>
                              <p className="text-sm text-gray-500">{booking.phone}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-medium text-gray-900">{booking.car}</p>
                              <p className="text-sm text-gray-500">{booking.license_plate || "N/A"}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-medium text-gray-900">{formatDate(booking.date)}</p>
                              <p className="text-sm text-gray-500">{booking.time_slot || formatTime(booking.date)}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            {booking.services ? (
                              <div className="flex flex-wrap gap-1">
                                {booking.services.slice(0, 2).map((s, idx) => (
                                  <span key={idx} className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-xs">
                                    {s.service_name || s.name || (typeof s === 'string' ? s : 'Dịch vụ')}
                                  </span>
                                ))}
                                {booking.services.length > 2 && (
                                  <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                                    +{booking.services.length - 2}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-gray-400 text-sm">N/A</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color}`}>
                              {statusInfo.icon} {booking.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-2">
                              {booking.status === "Chờ duyệt" && (
                                <>
                                  <button
                                    onClick={() => handleUpdateBookingStatus(booking.id, "Đã xác nhận")}
                                    className="px-3 py-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition text-sm font-medium"
                                  >
                                    ✓ Duyệt
                                  </button>
                                  <button
                                    onClick={() => handleUpdateBookingStatus(booking.id, "Đã hủy")}
                                    className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition text-sm font-medium"
                                  >
                                    ✗ Hủy
                                  </button>
                                </>
                              )}
                              {booking.status === "Đã xác nhận" && (
                                <button
                                  onClick={() => handleUpdateBookingStatus(booking.id, "Đang xử lý")}
                                  className="px-3 py-1.5 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition text-sm font-medium"
                                >
                                  🔧 Bắt đầu
                                </button>
                              )}
                              {booking.status === "Đang xử lý" && (
                                <button
                                  onClick={() => handleUpdateBookingStatus(booking.id, "Đã hoàn thành")}
                                  className="px-3 py-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition text-sm font-medium"
                                >
                                  ✅ Hoàn thành
                                </button>
                              )}
                              <button
                                onClick={() => setSelectedBooking(booking)}
                                className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition text-sm font-medium"
                              >
                                👁️ Chi tiết
                              </button>
                              <button
                                onClick={() => handleDeleteBooking(booking.id)}
                                className="px-3 py-1.5 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition text-sm font-medium"
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Maintenance Tab */}
        {activeTab === "maintenance" && (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            {filteredMaintenance.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">🔧</div>
                <p className="text-gray-500 text-lg">Chưa có bản ghi bảo dưỡng nào</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">ID</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Khách hàng</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Xe</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Mô tả</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Ngày</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Chi phí</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Trạng thái</th>
                      <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredMaintenance.map((record) => {
                      const statusInfo = statusConfig[record.status] || statusConfig["Đang xử lý"];
                      return (
                        <tr key={record.id} className="hover:bg-gray-50 transition">
                          <td className="px-6 py-4">
                            <span className="font-mono text-sm text-gray-600">#{record.id}</span>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium text-gray-900">{record.owner_name}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium text-gray-900">{record.car}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-gray-600 max-w-xs truncate">{record.description}</p>
                          </td>
                          <td className="px-6 py-4 text-gray-600">
                            {formatDate(record.date)}
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-bold text-green-600">
                              {Number(record.cost).toLocaleString()}đ
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color}`}>
                              {statusInfo.icon} {record.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-2">
                              {record.status === "Đang xử lý" && (
                                <button
                                  onClick={() => handleUpdateMaintenanceStatus(record.id, "Đã hoàn thành")}
                                  className="px-3 py-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition text-sm font-medium"
                                >
                                  ✅ Hoàn thành
                                </button>
                              )}
                              {record.status !== "Đã hủy" && record.status !== "Đã hoàn thành" && (
                                <button
                                  onClick={() => handleUpdateMaintenanceStatus(record.id, "Đã hủy")}
                                  className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition text-sm font-medium"
                                >
                                  ❌ Hủy
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">
                📋 Chi tiết đặt lịch #{selectedBooking.id}
              </h2>
              <button
                onClick={() => setSelectedBooking(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            <div className="p-6 space-y-6">
              {/* Customer Info */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="font-semibold text-gray-800 mb-3">👤 Thông tin khách hàng</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Họ tên</p>
                    <p className="font-medium">{selectedBooking.owner_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Điện thoại</p>
                    <p className="font-medium">{selectedBooking.phone}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{selectedBooking.owner_email || "N/A"}</p>
                  </div>
                </div>
              </div>

              {/* Vehicle Info */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="font-semibold text-gray-800 mb-3">🚗 Thông tin xe</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Xe</p>
                    <p className="font-medium">{selectedBooking.car}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Biển số</p>
                    <p className="font-medium">{selectedBooking.license_plate || "N/A"}</p>
                  </div>
                </div>
              </div>

              {/* Booking Info */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="font-semibold text-gray-800 mb-3">📅 Thông tin đặt lịch</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Ngày hẹn</p>
                    <p className="font-medium">{formatDate(selectedBooking.date)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Giờ hẹn</p>
                    <p className="font-medium">{selectedBooking.time_slot || formatTime(selectedBooking.date)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Trạng thái</p>
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${statusConfig[selectedBooking.status]?.color || "bg-gray-100"}`}>
                      {selectedBooking.status}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tổng tiền</p>
                    <p className="font-bold text-green-600 text-lg">
                      {Number(selectedBooking.total_price || 0).toLocaleString()}đ
                    </p>
                  </div>
                </div>
              </div>

              {/* Services */}
              {selectedBooking.services && selectedBooking.services.length > 0 && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-800 mb-3">🛠️ Dịch vụ đã chọn</h3>
                  <div className="space-y-2">
                    {selectedBooking.services.map((service, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center bg-white p-3 rounded-lg"
                      >
                        <div>
                          <p className="font-medium">
                            {service.service_name}
                          </p>
                          <p className="text-sm text-gray-500">
                            SL: {service.quantity}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-sm text-gray-500">
                            {Number(service.service_price).toLocaleString()}đ
                          </p>
                          <p className="font-bold text-green-600">
                            {Number(service.subtotal).toLocaleString()}đ
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              {selectedBooking.notes && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-800 mb-3">📝 Ghi chú</h3>
                  <p className="text-gray-600">{selectedBooking.notes}</p>
                </div>
              )}

              {/* BƯỚC 8: NÚT “THANH TOÁN” */}
              {selectedBooking.payment_id ? (
                <button
                  onClick={() => fetchQR(selectedBooking.payment_id)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg"
                >
                  💳 Thanh toán QR
                </button>
              ) : (
                <p className="text-red-500 text-sm">
                  ❌ Chưa tạo thanh toán cho lịch này
                </p>
              )}

              {/* BƯỚC 9: HIỂN THỊ QR */}
              {qrData && (
                <div className="mt-4 text-center">
                  <img src={qrData.qr_url} className="mx-auto" />
                  <p className="font-bold text-green-600">
                    {Number(qrData.amount).toLocaleString()}đ
                  </p>
                  <p className="text-sm">
                    Nội dung CK: <b>{qrData.payment_code}</b>
                  </p>
                </div>
              )}
            </div>
            <div className="p-6 border-t bg-gray-50 flex justify-end gap-3">
              <button
                onClick={() => setSelectedBooking(null)}
                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}

export default Maintenance;
