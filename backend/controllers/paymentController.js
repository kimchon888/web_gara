// backend/controllers/paymentController.js
import Payment from "../models/Payment.js";
import Booking from "../models/Booking.js";
import Maintenance from "../models/Maintenance.js";

// Helper để map payment status
const mapPaymentStatus = (status) => {
  const map = {
    'pending': 'Chờ thanh toán',
    'processing': 'Đang xử lý',
    'completed': 'Đã thanh toán',
    'failed': 'Thất bại',
    'refunded': 'Đã hoàn tiền'
  };
  return map[status] || status;
};

const mapPaymentMethod = (method) => {
  const map = {
    'cash': 'Tiền mặt',
    'bank_transfer': 'Chuyển khoản',
    'vnpay': 'VNPay',
    'momo': 'MoMo',
    'zalopay': 'ZaloPay'
  };
  return map[method] || method;
};

// Tạo payment cho booking
export const createPayment = async (req, res) => {
  try {
    const { booking_id, payment_method, notes } = req.body;
    const userId = req.user.id;

    // Validation
    if (!booking_id) {
      return res.status(400).json({ message: "Vui lòng chọn booking" });
    }

    // Kiểm tra booking tồn tại
    const booking = await Booking.findById(booking_id);
    if (!booking) {
      return res.status(404).json({ message: "Booking không tồn tại" });
    }

    // Kiểm tra xem đã có payment chưa
    const existingPayment = await Payment.findByBookingId(booking_id);
    if (existingPayment && existingPayment.payment_status === 'completed') {
      return res.status(400).json({ message: "Booking này đã được thanh toán" });
    }

    // Lấy maintenance nếu có
    const maintenance = await Maintenance.findByBookingId(booking_id);

    const paymentData = {
      booking_id,
      maintenance_id: maintenance?.id || null,
      user_id: userId,
      amount: booking.total_amount,
      payment_method: payment_method || 'cash',
      payment_status: 'pending',
      notes
    };

    const payment = await Payment.create(paymentData);

    res.status(201).json({
      message: "Tạo thanh toán thành công!",
      payment: {
        ...payment,
        payment_status: mapPaymentStatus(payment.payment_status),
        payment_method: mapPaymentMethod(payment.payment_method)
      }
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
    
    const formattedPayments = payments.map(p => ({
      ...p,
      payment_status_text: mapPaymentStatus(p.payment_status),
      payment_method_text: mapPaymentMethod(p.payment_method)
    }));
    
    res.json(formattedPayments);
  } catch (error) {
    console.error("❌ Lỗi getUserPayments:", error);
    res.status(500).json({ message: "Lỗi khi lấy danh sách thanh toán!", error: error.message });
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
