// backend/controllers/paymentController.js
import Payment from "../models/Payment.js";
import Booking from "../models/Booking.js";
import Maintenance from "../models/Maintenance.js";
import db from "../config/db.js";

// Helper để map payment status
const mapPaymentStatus = (status) => {
  const map = {
    pending: "Chờ thanh toán",
    processing: "Đang xử lý",
    completed: "Đã thanh toán",
    failed: "Thất bại",
    refunded: "Đã hoàn tiền",
  };
  return map[status] || status;
};

const mapPaymentMethod = (method) => {
  const map = {
    cash: "Tiền mặt",
    bank_transfer: "Chuyển khoản",
    vnpay: "VNPay",
    momo: "Momo",
    zalopay: "ZaloPay",
  };
  return map[method] || method;
};

const normalizePaymentCodeFromContent = (contentRaw) => {
  const content = String(contentRaw || "").trim();

  // Case 1: chuẩn DB: GARA_12_1766529162312
  const m1 = content.match(/GARA_\d+_\d+/);
  if (m1?.[0]) return m1[0];

  // Case 2: mất "_" => GARA121766529162312
  // Tách 13 số cuối làm timestamp (ms). Phần còn lại sau "GARA" là bookingId.
  const m2 = content.match(/GARA(\d{1,10})(\d{13})\b/);
  if (m2) {
    const bookingId = m2[1];
    const ts = m2[2];
    return `GARA_${bookingId}_${ts}`;
  }

  // fallback: nếu hệ thống bạn đôi khi dùng timestamp 10 số (seconds)
  const m3 = content.match(/GARA(\d{1,10})(\d{10})\b/);
  if (m3) {
    const bookingId = m3[1];
    const ts = m3[2];
    return `GARA_${bookingId}_${ts}`;
  }

  return null;
};

// Tạo payment cho booking (khách chọn cash/bank_transfer)
export const createPayment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { booking_id, payment_method, notes } = req.body;

    if (!booking_id) return res.status(400).json({ message: "Thiếu booking_id" });

    const booking = await Booking.findById(booking_id);
    if (!booking) return res.status(404).json({ message: "Booking không tồn tại" });

    const normalizedMethod = payment_method === "cash" ? "cash" : "bank_transfer";

    // tránh tạo trùng payment
    const existing = await Payment.findByBookingId(booking_id);
    if (existing && existing.payment_status !== "failed" && existing.payment_status !== "refunded") {
      return res.status(200).json({
        message: "Payment đã tồn tại",
        payment: {
          ...existing,
          payment_status_text: mapPaymentStatus(existing.payment_status),
          payment_method_text: mapPaymentMethod(existing.payment_method),
        },
      });
    }

    const maintenance = await Maintenance.findByBookingId(booking_id);

    const paymentCode = `GARA_${booking_id}_${Date.now()}`;

    const payment = await Payment.create({
      booking_id,
      maintenance_id: maintenance?.id || null,
      user_id: userId,
      amount: booking.total_amount,
      payment_method: normalizedMethod,
      payment_status: "pending",
      payment_code: paymentCode,
      notes: notes || null,
    });

    // Nếu chuyển khoản: tạo VietQR ngay
    let qr_url = null;
    if (normalizedMethod === "bank_transfer") {
      const bankCode = process.env.BANK_CODE || "TPB";
      const accountNo = process.env.BANK_ACCOUNT;
      const accountName = process.env.BANK_NAME;

      if (!accountNo || !accountName) {
        return res.status(500).json({ message: "Thiếu BANK_ACCOUNT/BANK_NAME trong .env" });
      }

      qr_url =
        `https://img.vietqr.io/image/${bankCode}-${accountNo}-compact2.png` +
        `?amount=${encodeURIComponent(payment.amount)}` +
        `&addInfo=${encodeURIComponent(payment.payment_code)}` +
        `&accountName=${encodeURIComponent(accountName)}`;

      await Payment.updateQrUrl(payment.id, qr_url);
    }

    res.status(201).json({
      message: "Tạo thanh toán thành công!",
      payment: {
        ...payment,
        qr_url,
        payment_status_text: mapPaymentStatus(payment.payment_status),
        payment_method_text: mapPaymentMethod(payment.payment_method),
      },
    });
  } catch (error) {
    console.error("❌ Lỗi createPayment:", error);
    res.status(500).json({ message: "Lỗi khi tạo thanh toán!", error: error.message });
  }
};

// Lấy tất cả payments (Admin)
export const getPayments = async (req, res) => {
  try {
    const payments = await Payment.findAll();
    
    const formattedPayments = payments.map(p => ({
      ...p,
      payment_status_text: mapPaymentStatus(p.payment_status),
      payment_method_text: mapPaymentMethod(p.payment_method)
    }));
    
    res.json(formattedPayments);
  } catch (error) {
    console.error("❌ Lỗi getPayments:", error);
    res.status(500).json({ message: "Lỗi khi lấy danh sách thanh toán!", error: error.message });
  }
};

// Lấy payment theo ID
export const getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;
    const payment = await Payment.findById(id);
    
    if (!payment) {
      return res.status(404).json({ message: "Thanh toán không tồn tại" });
    }

    res.json({
      ...payment,
      payment_status_text: mapPaymentStatus(payment.payment_status),
      payment_method_text: mapPaymentMethod(payment.payment_method)
    });
  } catch (error) {
    console.error("❌ Lỗi getPaymentById:", error);
    res.status(500).json({ message: "Lỗi khi lấy chi tiết thanh toán!", error: error.message });
  }
};

// Lấy payments của user hiện tại
export const getUserPayments = async (req, res) => {
  try {
    const userId = req.user.id;
    const payments = await Payment.findByUserId(userId);

    const mapped = payments.map((p) => ({
      ...p,
      payment_status_text: mapPaymentStatus(p.payment_status),
      payment_method_text: mapPaymentMethod(p.payment_method),
    }));

    res.json(mapped);
  } catch (err) {
    console.error("❌ getUserPayments:", err);
    res.status(500).json({ message: "Lỗi lấy thanh toán", error: err.message });
  }
};

// Lấy payment theo booking
export const getPaymentByBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const payment = await Payment.findByBookingId(bookingId);
    
    if (!payment) {
      return res.status(404).json({ message: "Chưa có thanh toán cho booking này" });
    }

    res.json({
      ...payment,
      payment_status_text: mapPaymentStatus(payment.payment_status),
      payment_method_text: mapPaymentMethod(payment.payment_method)
    });
  } catch (error) {
    console.error("❌ Lỗi getPaymentByBooking:", error);
    res.status(500).json({ message: "Lỗi khi lấy thông tin thanh toán!", error: error.message });
  }
};

// Cập nhật trạng thái thanh toán (Admin)
export const updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_status, transaction_id } = req.body;

    const payment = await Payment.findById(id);
    if (!payment) {
      return res.status(404).json({ message: "Thanh toán không tồn tại" });
    }

    const validStatuses = ['pending', 'processing', 'completed', 'failed', 'refunded'];
    if (!validStatuses.includes(payment_status)) {
      return res.status(400).json({ 
        message: "Trạng thái không hợp lệ",
        validStatuses 
      });
    }

    await Payment.updateStatus(id, payment_status, transaction_id);

    // Nếu thanh toán hoàn thành, cập nhật booking status
    if (payment_status === 'completed') {
      await Booking.updateStatus(payment.booking_id, 'completed');
    }

    res.json({ 
      message: "Cập nhật trạng thái thanh toán thành công!",
      payment_status: mapPaymentStatus(payment_status)
    });
  } catch (error) {
    console.error("❌ Lỗi updatePaymentStatus:", error);
    res.status(500).json({ message: "Lỗi khi cập nhật trạng thái!", error: error.message });
  }
};

// Xử lý thanh toán tiền mặt (Admin confirm)
export const confirmCashPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;

    const payment = await Payment.findById(id);
    if (!payment) {
      return res.status(404).json({ message: "Thanh toán không tồn tại" });
    }

    if (payment.payment_status === 'completed') {
      return res.status(400).json({ message: "Thanh toán này đã được xác nhận" });
    }

    await Payment.updateStatus(id, 'completed', `CASH-${Date.now()}`);

    // Cập nhật booking status
    await Booking.updateStatus(payment.booking_id, 'completed');

    res.json({ message: "Xác nhận thanh toán tiền mặt thành công!" });
  } catch (error) {
    console.error("❌ Lỗi confirmCashPayment:", error);
    res.status(500).json({ message: "Lỗi khi xác nhận thanh toán!", error: error.message });
  }
};

// Simulate VNPay/MoMo payment (Demo)
export const processOnlinePayment = async (req, res) => {
  try {
    const { booking_id, payment_method } = req.body;
    const userId = req.user.id;

    // Kiểm tra booking
    const booking = await Booking.findById(booking_id);
    if (!booking) {
      return res.status(404).json({ message: "Booking không tồn tại" });
    }

    // Kiểm tra booking thuộc về user
    if (booking.user_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: "Bạn không có quyền thanh toán booking này" });
    }

    // Kiểm tra payment đã tồn tại
    let payment = await Payment.findByBookingId(booking_id);
    
    if (!payment) {
      // Tạo payment mới
      const maintenance = await Maintenance.findByBookingId(booking_id);
      payment = await Payment.create({
        booking_id,
        maintenance_id: maintenance?.id || null,
        user_id: userId,
        amount: booking.total_amount,
        payment_method: payment_method || 'vnpay',
        payment_status: 'processing'
      });
    } else {
      // Cập nhật payment method
      await Payment.updateStatus(payment.id, 'processing');
    }

    // Simulate payment processing (trong thực tế sẽ redirect đến payment gateway)
    // Đây là demo nên auto complete sau 2 giây
    setTimeout(async () => {
      try {
        await Payment.updateStatus(payment.id, 'completed', `${payment_method.toUpperCase()}-${Date.now()}`);
        await Booking.updateStatus(booking_id, 'completed');
      } catch (err) {
        console.error("Error completing payment:", err);
      }
    }, 2000);

    res.json({
      message: "Đang xử lý thanh toán...",
      payment_url: `http://localhost:5000/api/payments/callback?id=${payment.id}`,
      payment_id: payment.id
    });
  } catch (error) {
    console.error("❌ Lỗi processOnlinePayment:", error);
    res.status(500).json({ message: "Lỗi khi xử lý thanh toán!", error: error.message });
  }
};

// Payment callback (Demo)
export const paymentCallback = async (req, res) => {
  try {
    const { id, status } = req.query;
    
    if (!id) {
      return res.status(400).json({ message: "Missing payment ID" });
    }

    const payment = await Payment.findById(id);
    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    // Demo: auto complete
    const paymentStatus = status === 'failed' ? 'failed' : 'completed';
    await Payment.updateStatus(id, paymentStatus, `CALLBACK-${Date.now()}`);

    if (paymentStatus === 'completed') {
      await Booking.updateStatus(payment.booking_id, 'completed');
    }

    // Redirect về frontend
    res.redirect(`http://localhost:5173/payment-result?status=${paymentStatus}&booking=${payment.booking_id}`);
  } catch (error) {
    console.error("❌ Lỗi paymentCallback:", error);
    res.redirect(`http://localhost:5173/payment-result?status=error`);
  }
};

// Lấy thống kê doanh thu (Admin)
export const getRevenueStats = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const stats = await Payment.getRevenue({ start_date, end_date });
    
    const statusCounts = await Payment.countByStatus();
    
    res.json({
      revenue: stats,
      statusCounts
    });
  } catch (error) {
    console.error("❌ Lỗi getRevenueStats:", error);
    res.status(500).json({ message: "Lỗi khi lấy thống kê doanh thu!", error: error.message });
  }
};

// Xóa payment (Admin)
export const deletePayment = async (req, res) => {
  try {
    const { id } = req.params;

    const payment = await Payment.findById(id);
    if (!payment) {
      return res.status(404).json({ message: "Thanh toán không tồn tại" });
    }

    if (payment.payment_status === 'completed') {
      return res.status(400).json({ message: "Không thể xóa thanh toán đã hoàn thành" });
    }

    await Payment.delete(id);
    res.json({ message: "Xóa thanh toán thành công!" });
  } catch (error) {
    console.error("❌ Lỗi deletePayment:", error);
    res.status(500).json({ message: "Lỗi khi xóa thanh toán!", error: error.message });
  }
};

// Lấy QR VietQR theo paymentId
export const createVietQR = async (req, res) => {
  try {
    const { id } = req.params;
    const payment = await Payment.findById(id);
    if (!payment) return res.status(404).json({ message: "Payment không tồn tại" });

    const bankCode = process.env.BANK_CODE || "TPB";
    const accountNo = process.env.BANK_ACCOUNT;
    const accountName = process.env.BANK_NAME;

    if (!accountNo || !accountName) {
      return res.status(500).json({ message: "Thiếu BANK_ACCOUNT/BANK_NAME trong .env" });
    }
    if (!payment.payment_code) {
      return res.status(500).json({ message: "Payment thiếu payment_code" });
    }

    const qr_url =
      `https://img.vietqr.io/image/${bankCode}-${accountNo}-compact2.png` +
      `?amount=${encodeURIComponent(payment.amount)}` +
      `&addInfo=${encodeURIComponent(payment.payment_code)}` +
      `&accountName=${encodeURIComponent(accountName)}`;

    await Payment.updateQrUrl(payment.id, qr_url);

    res.json({ qr_url, amount: payment.amount, payment_code: payment.payment_code });
  } catch (err) {
    console.error("❌ createVietQR error:", err);
    res.status(500).json({ message: "Lỗi tạo VietQR", error: err.message });
  }
};

// Webhook SePay (public)
export const sepayWebhook = async (req, res) => {
  try {
    console.log("✅ SePay webhook headers:", req.headers);
    console.log("✅ SePay webhook body:", req.body);

    const amount = Number(req.body.amount ?? req.body.transferAmount ?? req.body.money);
    const content = String(req.body.content ?? req.body.description ?? req.body.transferContent ?? "").trim();
    const transactionId = String(req.body.transaction_id ?? req.body.transactionId ?? req.body.id ?? "").trim();

    const paymentCode = normalizePaymentCodeFromContent(content);

    if (!amount || !paymentCode) {
      console.warn("⚠️ Webhook ignored (missing amount/paymentCode):", { amount, content, transactionId });
      return res.status(200).json({ success: true, ignored: true, reason: "missing_amount_or_code" });
    }

    const payment = await Payment.findByPaymentCode(paymentCode);

    if (!payment) {
      console.warn("⚠️ Webhook nhận được nhưng không match payment:", { amount, content, paymentCode, transactionId });
      return res.status(200).json({ success: true, ignored: true, reason: "no_match" });
    }

    // So tiền: bạn có thể giữ strict === hoặc cho phép >=
    if (Number(payment.amount) !== amount) {
      console.warn("⚠️ Amount mismatch:", { expected: Number(payment.amount), got: amount, paymentCode });
      return res.status(200).json({ success: true, ignored: true, reason: "amount_mismatch" });
    }

    if (payment.payment_status === "completed") {
      return res.status(200).json({ success: true, message: "Already completed" });
    }

    await Payment.updateStatus(
      payment.id,
      "completed",
      transactionId || `SEPAY-${Date.now()}`,
      new Date()
    );

    return res.status(200).json({ success: true, updated: true, paymentId: payment.id });
  } catch (err) {
    console.error("❌ sepayWebhook error:", err);
    return res.status(200).json({ success: true, ignored: true, reason: "server_error", error: err.message });
  }
};

// Lấy thống kê thanh toán
export const getPaymentStats = async (req, res) => {
  try {
    const stats = await Payment.getStats();

    const todayRevenue = await new Promise((resolve, reject) => {
      const sql = `
        SELECT COALESCE(SUM(amount), 0) AS todayRevenue
        FROM payments
        WHERE payment_status = 'completed'
          AND paid_at IS NOT NULL
          AND DATE(paid_at) = CURDATE()
      `;
      db.query(sql, (err, rows) => {
        if (err) return reject(err);
        resolve(Number(rows?.[0]?.todayRevenue || 0));
      });
    });

    const totalRevenue = await new Promise((resolve, reject) => {
      const sql = `
        SELECT COALESCE(SUM(amount), 0) AS totalRevenue
        FROM payments
        WHERE payment_status = 'completed'
      `;
      db.query(sql, (err, rows) => {
        if (err) return reject(err);
        resolve(Number(rows?.[0]?.totalRevenue || 0));
      });
    });

    // Ép kiểu số để frontend khỏi bị string
    res.json({
      total: Number(stats.total || 0),
      pending: Number(stats.pending || 0),
      completed: Number(stats.completed || 0),
      totalRevenue: Number(stats.totalRevenue || 0),
      todayRevenue: Number(stats.todayRevenue || 0),
      todayRevenue,
      totalRevenue,
    });
  } catch (err) {
    console.error("❌ getPaymentStats:", err);
    res.status(500).json({ message: "Lỗi lấy thống kê thanh toán", error: err.message });
  }
};

// filepath: backend/controllers/appointmentController.js
export const getAppointments = async (req, res) => {
  try {
    const userId = req.user.id;
    const appointments = await Appointment.findByUserId(userId);
    res.json(appointments);
  } catch (err) {
    res.status (500).json({ message: "Lỗi lấy danh sách lịch hẹn" });
  }
};
