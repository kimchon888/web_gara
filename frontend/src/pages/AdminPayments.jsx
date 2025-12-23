import { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

const statusConfig = {
  pending: { label: "Chờ thanh toán", color: "bg-yellow-100 text-yellow-700", icon: "⏳" },
  completed: { label: "Đã thanh toán", color: "bg-green-100 text-green-700", icon: "✅" },
  failed: { label: "Thất bại", color: "bg-red-100 text-red-700", icon: "❌" },
  refunded: { label: "Đã hoàn tiền", color: "bg-purple-100 text-purple-700", icon: "↩️" },
};

const methodConfig = {
  cash: { label: "Tiền mặt", icon: "💵" },
  bank_transfer: { label: "Chuyển khoản", icon: "🏦" },
  vnpay: { label: "VNPay", icon: "🔷" },
  momo: { label: "Momo", icon: "📱" },
};

function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    totalRevenue: 0,
    todayRevenue: 0,
  });

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const token = localStorage.getItem("token");
      const [paymentsRes, statsRes] = await Promise.all([
        axios.get(`${API_URL}/payments`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API_URL}/payments/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const paymentsData = paymentsRes.data || [];
      setPayments(paymentsData);

      const statsData = statsRes.data;

      // helper: same local date
      const isSameLocalDate = (a, b) =>
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();

      // Tổng doanh thu = tổng total_revenue của các nhóm có payment_status === 'completed'
      const totalRevenue = (statsData?.revenue || [])
        .filter((r) => r.payment_status === "completed")
        .reduce((sum, r) => sum + toNumber(r.total_revenue), 0);

      // Tổng giao dịch completed/pending lấy từ statusCounts
      const completedCount =
        (statsData?.statusCounts || []).find((s) => s.payment_status === "completed")?.count ?? 0;
      const pendingCount =
        (statsData?.statusCounts || []).find((s) => s.payment_status === "pending")?.count ?? 0;
      const totalCount = (statsData?.statusCounts || []).reduce((sum, s) => sum + toNumber(s.count), 0);

      // ✅ Doanh thu hôm nay: tính trực tiếp từ list payments đã load
      const todayRevenue = paymentsData
        .filter((p) => p.payment_status === "completed")
        .filter((p) => p.paid_at || p.created_at)
        .filter((p) => {
          const d = new Date(p.paid_at || p.created_at);
          if (Number.isNaN(d.getTime())) return false;
          return isSameLocalDate(d, new Date());
        })
        .reduce((sum, p) => sum + toNumber(p.amount), 0);

      setStats({
        total: toNumber(totalCount),
        pending: toNumber(pendingCount),
        completed: toNumber(completedCount),
        todayRevenue,
        totalRevenue,
      });
    } catch (error) {
      console.error("Error fetching payments:", error);
    } finally {
      setLoading(false);
    }
  };

  // helper parse number from "10000.00"
  const toNumber = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };

  const handleConfirmCash = async (paymentId) => {
    if (!window.confirm("Xác nhận đã nhận tiền mặt từ khách hàng?")) return;

    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `${API_URL}/payments/${paymentId}/confirm-cash`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("✅ Đã xác nhận thanh toán tiền mặt!");
      fetchPayments();
    } catch (error) {
      alert("❌ " + (error.response?.data?.message || "Có lỗi xảy ra"));
    }
  };

  const handleRefund = async (paymentId) => {
    if (!window.confirm("Bạn có chắc muốn hoàn tiền cho thanh toán này?")) return;

    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `${API_URL}/payments/${paymentId}/refund`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("✅ Đã hoàn tiền!");
      fetchPayments();
    } catch (error) {
      alert("❌ " + (error.response?.data?.message || "Có lỗi xảy ra"));
    }
  };

  const filteredPayments =
    filterStatus === "all"
      ? payments
      : payments.filter((p) => p.payment_status === filterStatus);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-green-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800">💰 Quản lý thanh toán</h1>
          <p className="text-gray-600 mt-2">Theo dõi và xác nhận thanh toán từ khách hàng</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <span className="text-2xl">📊</span>
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
                <p className="text-gray-600 text-sm">Tổng giao dịch</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <span className="text-2xl">⏳</span>
              </div>
              <div>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
                <p className="text-gray-600 text-sm">Chờ xử lý</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <span className="text-2xl">✅</span>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
                <p className="text-gray-600 text-sm">Hoàn thành</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-100 rounded-lg">
                <span className="text-2xl">💵</span>
              </div>
              <div>
                <p className="text-lg font-bold text-emerald-600">
                  {Number(stats.todayRevenue || 0).toLocaleString()}đ
                </p>
                <p className="text-gray-600 text-sm">Hôm nay</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <span className="text-2xl">💰</span>
              </div>
              <div>
                <p className="text-lg font-bold text-purple-600">
                  {Number(stats.totalRevenue || 0).toLocaleString()}đ
                </p>
                <p className="text-gray-600 text-sm">Tổng doanh thu</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          <button
            onClick={() => setFilterStatus("all")}
            className={`px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
              filterStatus === "all"
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-600 hover:bg-gray-100"
            }`}
          >
            Tất cả ({payments.length})
          </button>
          {Object.entries(statusConfig).map(([key, config]) => {
            const count = payments.filter((p) => p.payment_status === key).length;
            return (
              <button
                key={key}
                onClick={() => setFilterStatus(key)}
                className={`px-4 py-2 rounded-lg font-medium transition whitespace-nowrap flex items-center gap-1 ${
                  filterStatus === key
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-600 hover:bg-gray-100"
                }`}
              >
                {config.icon} {config.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Payments List */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Mã GD
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Khách hàng
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Booking
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Số tiền
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    PT thanh toán
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Thời gian
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                      <div className="text-4xl mb-2">💰</div>
                      <p>Chưa có giao dịch nào</p>
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((payment) => {
                    const status = statusConfig[payment.payment_status] || statusConfig.pending;
                    const method = methodConfig[payment.payment_method] || { label: payment.payment_method, icon: "💳" };

                    return (
                      <tr key={payment.id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4">
                          <span className="font-mono text-sm text-gray-600">
                            #{payment.id}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-medium text-gray-900">
                              {payment.owner_name || payment.user_name || "N/A"}
                            </p>
                            <p className="text-sm text-gray-500">
                              {payment.customer_phone || payment.user_email || ""}
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded text-sm font-mono">
                            #{payment.booking_id}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-bold text-green-600 text-lg">
                            {Number(payment.amount).toLocaleString()}đ
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm bg-gray-100">
                            {method.icon} {method.label}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${status.color}`}>
                            {status.icon} {status.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {formatDate(payment.created_at)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            {payment.payment_status === "pending" && payment.payment_method === "cash" && (
                              <button
                                onClick={() => handleConfirmCash(payment.id)}
                                className="px-3 py-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition text-sm font-medium"
                              >
                                ✓ Xác nhận
                              </button>
                            )}
                            {payment.payment_status === "completed" && (
                              <button
                                onClick={() => handleRefund(payment.id)}
                                className="px-3 py-1.5 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition text-sm font-medium"
                              >
                                ↩️ Hoàn tiền
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Summary */}
        <div className="mt-8 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-6 text-white">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div>
              <h3 className="text-xl font-bold mb-1">📈 Tổng kết</h3>
              <p className="text-green-100">Doanh thu được tính từ các giao dịch đã hoàn thành</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-green-100">Tổng doanh thu</p>
              <p className="text-3xl font-bold">
                {Number(stats.totalRevenue || 0).toLocaleString()}đ
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminPayments;
