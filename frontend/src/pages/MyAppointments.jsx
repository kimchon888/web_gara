import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function MyAppointments() {
  const [bookings, setBookings] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("bookings");
  const [qrData, setQrData] = useState(null);

  useEffect(() => {
    fetchMyData();
  }, []);

  const fetchMyData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Vui lòng đăng nhập để xem lịch hẹn");
        return;
      }

      const headers = { Authorization: `Bearer ${token}` };

      const [bookingsRes, maintenanceRes, paymentsRes] = await Promise.all([
        axios.get(`${API_URL}/bookings/my`, { headers }),
        axios.get(`${API_URL}/maintenance/my/records`, { headers }),
        axios.get(`${API_URL}/payments/my`, { headers }), // Gọi API thanh toán
      ]);

      setBookings(bookingsRes.data || []);
      setMaintenance(maintenanceRes.data || []);
      setPayments(paymentsRes.data || []); // Lưu dữ liệu thanh toán
    } catch (err) {
      console.error("❌ Lỗi khi tải dữ liệu:", err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        alert("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (id) => {
    if (!window.confirm("Bạn có chắc muốn hủy lịch hẹn này không?")) return;

    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `${API_URL}/bookings/${id}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("✅ Đã hủy lịch hẹn thành công!");
      fetchMyData();
    } catch (err) {
      alert("❌ " + (err.response?.data?.message || "Không thể hủy lịch hẹn"));
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      "Chờ duyệt": "bg-yellow-100 text-yellow-800 border-yellow-300",
      "Đã xác nhận": "bg-blue-100 text-blue-800 border-blue-300",
      "Đang xử lý": "bg-purple-100 text-purple-800 border-purple-300",
      "Đã hoàn thành": "bg-green-100 text-green-800 border-green-300",
      "Đã hủy": "bg-red-100 text-red-800 border-red-300",
      "Chờ xử lý": "bg-yellow-100 text-yellow-800 border-yellow-300",
      "Chờ thanh toán": "bg-orange-100 text-orange-800 border-orange-300",
      "Đã thanh toán": "bg-green-100 text-green-800 border-green-300",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-300";
  };

  const getStatusIcon = (status) => {
    const icons = {
      "Chờ duyệt": "⏳",
      "Đã xác nhận": "✅",
      "Đang xử lý": "🔧",
      "Đã hoàn thành": "🎉",
      "Đã hủy": "❌",
    };
    return icons[status] || "📋";
  };

  const fetchQR = async (paymentId) => {
    const token = localStorage.getItem("token");
    const res = await axios.get(
      `${API_URL}/payments/${paymentId}/vietqr`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setQrData(res.data);
  };

  const startPaymentPolling = () => {
    let ticks = 0;
    const timer = setInterval(async () => {
      ticks += 1;
      await fetchPayments();
      if (ticks >= 12) clearInterval(timer); // 12*5s = 60s
    }, 5000);
  };

  const waitAndRefreshPayments = () => {
    let count = 0;
    const timer = setInterval(async () => {
      count += 1;
      await fetchPayments?.();
      if (count >= 6) clearInterval(timer); // 6 lần => ~30s nếu interval 5s
    }, 5000);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800">📅 Lịch hẹn của tôi</h1>
            <p className="text-gray-600 mt-2">Quản lý tất cả lịch hẹn và dịch vụ của bạn</p>
          </div>
          <Link
            to="/booking"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition transform hover:scale-105 flex items-center gap-2"
          >
            <span>+</span> Đặt lịch mới
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-3xl font-bold text-blue-600">{bookings.length}</p>
            <p className="text-gray-600 text-sm">Tổng đặt lịch</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-3xl font-bold text-yellow-600">
              {bookings.filter((b) => b.status === "Chờ duyệt").length}
            </p>
            <p className="text-gray-600 text-sm">Chờ xác nhận</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-3xl font-bold text-purple-600">
              {bookings.filter((b) => b.status === "Đang xử lý").length}
            </p>
            <p className="text-gray-600 text-sm">Đang xử lý</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-3xl font-bold text-green-600">
              {bookings.filter((b) => b.status === "Đã hoàn thành").length}
            </p>
            <p className="text-gray-600 text-sm">Hoàn thành</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-t-2xl shadow-sm">
          <div className="flex border-b">
            {[
              { key: "bookings", label: "Đặt lịch", count: bookings.length, icon: "📅" },
              { key: "maintenance", label: "Lịch sử bảo dưỡng", count: maintenance.length, icon: "🔧" },
              { key: "payments", label: "Thanh toán", count: payments.length, icon: "💳" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 px-6 py-4 font-medium transition relative ${
                  activeTab === tab.key
                    ? "text-blue-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <span className="flex items-center justify-center gap-2">
                  <span>{tab.icon}</span>
                  {tab.label}
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${
                      activeTab === tab.key
                        ? "bg-blue-100 text-blue-600"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                </span>
                {activeTab === tab.key && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-b-2xl shadow-sm p-6">
          {/* Bookings Tab */}
          {activeTab === "bookings" && (
            <div>
              {bookings.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-6xl mb-4">📅</div>
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">
                    Chưa có lịch đặt nào
                  </h3>
                  <p className="text-gray-500 mb-6">
                    Hãy đặt lịch để được phục vụ tốt nhất
                  </p>
                  <Link
                    to="/booking"
                    className="inline-block bg-blue-600 text-white px-8 py-3 rounded-xl hover:bg-blue-700 transition"
                  >
                    Đặt lịch ngay
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-800">
                              {booking.car}
                            </h3>
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                                booking.status
                              )}`}
                            >
                              {getStatusIcon(booking.status)} {booking.status}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-gray-600">
                            <div>
                              <span className="text-gray-400">Mã đơn:</span>
                              <p className="font-medium">#{booking.id}</p>
                            </div>
                            <div>
                              <span className="text-gray-400">Ngày hẹn:</span>
                              <p className="font-medium">
                                {new Date(booking.appointment_date).toLocaleDateString(
                                  "vi-VN",
                                  {
                                    day: "2-digit",
                                    month: "2-digit",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  }
                                )}
                              </p>
                            </div>
                            <div>
                              <span className="text-gray-400">Biển số:</span>
                              <p className="font-medium">
                                {booking.license_plate || "N/A"}
                              </p>
                            </div>
                            <div>
                              <span className="text-gray-400">Tổng tiền:</span>
                              <p className="font-bold text-blue-600">
                                {Number(booking.total_amount).toLocaleString()}đ
                              </p>
                            </div>
                          </div>
                          {/* Services */}
                          {booking.services && booking.services.length > 0 && (
                            <div className="mt-3 pt-3 border-t">
                              <p className="text-sm text-gray-500 mb-1">Dịch vụ:</p>
                              <div className="flex flex-wrap gap-2">
                                {booking.services.map((s, idx) => (
                                  <span
                                    key={idx}
                                    className="bg-gray-100 px-2 py-1 rounded text-xs"
                                  >
                                    {s.service_name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          {(booking.status === "Chờ duyệt" ||
                            booking.status === "Đã xác nhận") && (
                            <button
                              onClick={() => handleCancelBooking(booking.id)}
                              className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition text-sm font-medium"
                            >
                              Hủy lịch
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Maintenance Tab */}
          {activeTab === "maintenance" && (
            <div>
              {maintenance.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-6xl mb-4">🔧</div>
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">
                    Chưa có lịch sử bảo dưỡng
                  </h3>
                  <p className="text-gray-500">
                    Lịch sử sẽ hiển thị sau khi bạn hoàn thành dịch vụ
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {maintenance.map((record) => (
                    <div
                      key={record.id}
                      className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-800">
                              {record.car}
                            </h3>
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                                record.status
                              )}`}
                            >
                              {record.status}
                            </span>
                          </div>
                          <p className="text-gray-600 mb-2">{record.description}</p>
                          <div className="flex gap-6 text-sm text-gray-500">
                            <span>
                              📅{" "}
                              {new Date(record.created_at).toLocaleDateString("vi-VN")}
                            </span>
                            {record.actual_cost > 0 && (
                              <span className="font-semibold text-green-600">
                                💰 {Number(record.actual_cost).toLocaleString()}đ
                              </span>
                            )}
                          </div>
                          {record.mechanic_notes && (
                            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Ghi chú thợ:</span>{" "}
                                {record.mechanic_notes}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Payments Tab */}
          {activeTab === "payments" && (
            <div>
              {payments.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-6xl mb-4">💳</div>
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">
                    Chưa có thanh toán nào
                  </h3>
                  <p className="text-gray-500">
                    Lịch sử thanh toán sẽ hiển thị ở đây
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition"
                    >
                      <div className="flex justify-between items-center gap-4">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-gray-800">
                              Đơn hàng #{payment.booking_id}
                            </h3>
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                                payment.payment_status_text
                              )}`}
                            >
                              {payment.payment_status_text}
                            </span>
                          </div>

                          <div className="flex gap-4 text-sm text-gray-500 flex-wrap">
                            <span>{payment.car}</span>
                            <span>|</span>
                            <span>{payment.payment_method_text}</span>
                            <span>|</span>
                            <span>{new Date(payment.created_at).toLocaleDateString("vi-VN")}</span>
                          </div>

                          {payment.payment_status === "pending" && payment.payment_method === "bank_transfer" && (
                            <div className="mt-3">
                              <button
                                onClick={async () => {
                                  await fetchQR(payment.id);
                                  startPaymentPolling();
                                }}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                              >
                                Hiển thị QR chuyển khoản
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="text-right">
                          <p className="text-2xl font-bold text-blue-600">
                            {Number(payment.amount).toLocaleString()}đ
                          </p>
                          {payment.paid_at && (
                            <p className="text-sm text-green-600">
                              Đã thanh toán {new Date(payment.paid_at).toLocaleString("vi-VN")}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Hiển thị QR nếu có */}
        {qrData && (
          <div className="mt-4 text-center">
            <img src={qrData.qr_url} className="mx-auto" alt="QR Code" />
            <p className="font-bold text-green-600">
              {Number(qrData.amount).toLocaleString()}đ
            </p>
            <p className="text-sm">
              Nội dung CK: <b>{qrData.payment_code}</b>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyAppointments;
