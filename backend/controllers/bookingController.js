// backend/controllers/bookingController.js
import Booking from "../models/Booking.js";
import Maintenance from "../models/Maintenance.js";
import Payment from "../models/Payment.js";
import Service from "../models/Service.js";
import User from "../models/User.js";

// Helper function để map status
const mapStatusToVietnamese = (status) => {
  const map = {
    'pending': 'Chờ duyệt',
    'confirmed': 'Đã xác nhận',
    'in_service': 'Đang xử lý',
    'completed': 'Đã hoàn thành',
    'cancelled': 'Đã hủy'
  };
  return map[status] || status;
};

const mapStatusToEnglish = (status) => {
  const map = {
    'Chờ duyệt': 'pending',
    'Đã xác nhận': 'confirmed',
    'Đang xử lý': 'in_service',
    'Đã hoàn thành': 'completed',
    'Đã hủy': 'cancelled'
  };
  return map[status] || status;
};

// Tạo booking mới (User logged in)
export const createBooking = async (req, res) => {
  try {
    const { phone, car, license_plate, appointment_date, notes, services, payment_method } = req.body;
    const userId = req.user.id;

    const normalizedMethod = payment_method === "bank_transfer" ? "bank_transfer" : "cash";

    // Validation
    if (!phone || !car || !appointment_date) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin" });
    }

    // Validate date không được ở quá khứ
    const bookingDate = new Date(appointment_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (bookingDate < today) {
      return res.status(400).json({ message: "Ngày đặt lịch không được ở quá khứ" });
    }

    // Kiểm tra slot có trống không
    const isAvailable = await Booking.checkSlotAvailable(appointment_date);
    if (!isAvailable) {
      return res.status(400).json({ message: "Khung giờ này đã đầy, vui lòng chọn giờ khác" });
    }

    // Lấy thông tin user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "Người dùng không tồn tại" });
    }

    // Xử lý services và tính tổng tiền
    let totalAmount = 0;
    let serviceList = [];

    if (services && services.length > 0) {
      const serviceIds = services.map(s => s.id || s.service_id);
      const dbServices = await Service.findByIds(serviceIds);
      
      serviceList = dbServices.map(service => {
        const selectedService = services.find(s => (s.id || s.service_id) === service.id);
        const quantity = selectedService?.quantity || 1;
        const subtotal = service.price * quantity;
        totalAmount += subtotal;
        
        return {
          service_id: service.id,
          service_name: service.name,
          service_price: service.price,
          quantity,
          subtotal
        };
      });
    }

    // Tạo booking
    const bookingData = {
      user_id: userId,
      owner_name: user.name,
      phone,
      email: user.email,
      car,
      license_plate: license_plate || null,
      appointment_date,
      notes: notes || null,
      total_amount: totalAmount,
      status: 'pending',
      payment_method: normalizedMethod
    };

    const booking = await Booking.create(bookingData);

    // Thêm services vào booking
    if (serviceList.length > 0) {
      await Booking.addServices(booking.id, serviceList);
    }

    res.status(201).json({
      message: "Đặt lịch thành công!",
      booking: {
        ...booking,
        services: serviceList,
        status: mapStatusToVietnamese(booking.status)
      }
    });
  } catch (error) {
    console.error("❌ Lỗi createBooking:", error);
    res.status(500).json({ message: "Lỗi khi đặt lịch!", error: error.message });
  }
};

// Lấy tất cả bookings (Admin)
export const getBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll();
    // Map status sang tiếng Việt
    const formattedBookings = bookings.map(b => ({
      ...b,
      status: mapStatusToVietnamese(b.status)
    }));
    res.json(formattedBookings);
  } catch (error) {
    console.error("❌ Lỗi getBookings:", error);
    res.status(500).json({ message: "Lỗi khi lấy danh sách!", error: error.message });
  }
};

// Lấy booking theo ID
export const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id);
    
    if (!booking) {
      return res.status(404).json({ message: "Booking không tồn tại" });
    }

    res.json({
      ...booking,
      status: mapStatusToVietnamese(booking.status)
    });
  } catch (error) {
    console.error("❌ Lỗi getBookingById:", error);
    res.status(500).json({ message: "Lỗi khi lấy chi tiết!", error: error.message });
  }
};

// Lấy bookings của user hiện tại
export const getUserBookings = async (req, res) => {
  try {
    const userId = req.user.id;
    const bookings = await Booking.findByUserId(userId);
    
    // Map status sang tiếng Việt
    const formattedBookings = bookings.map(b => ({
      ...b,
      status: mapStatusToVietnamese(b.status)
    }));
    
    res.json(formattedBookings);
  } catch (error) {
    console.error("❌ Lỗi getUserBookings:", error);
    res.status(500).json({ message: "Lỗi khi lấy danh sách!", error: error.message });
  }
};

// Cập nhật status + tạo maintenance_records (Admin)
export const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validation
    const validStatuses = ["Chờ duyệt", "Đã xác nhận", "Đang xử lý", "Đã hoàn thành", "Đã hủy", 
                          "pending", "confirmed", "in_service", "completed", "cancelled"];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Trạng thái không hợp lệ",
        validStatuses: ["Chờ duyệt", "Đã xác nhận", "Đang xử lý", "Đã hoàn thành", "Đã hủy"]
      });
    }

    // Lấy booking
    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ message: "Booking không tồn tại" });
    }

    const dbStatus = mapStatusToEnglish(status);

    // Cập nhật status trong bookings
    await Booking.updateStatus(id, dbStatus);

    // Nếu status là "Đã xác nhận" hoặc "confirmed", tạo maintenance record
    if (dbStatus === "confirmed") {
      // Kiểm tra xem đã có maintenance record chưa
      const existingMaintenance = await Maintenance.findByBookingId(id);
      
      if (!existingMaintenance) {
        const maintData = {
          booking_id: id,
          user_id: booking.user_id,
          car: booking.car,
          license_plate: booking.license_plate,
          description: `Đơn hàng #${id} - ${booking.car}`,
          status: 'pending'
        };
        await Maintenance.create(maintData);
      }
    }

    // Nếu status là "Đang xử lý", cập nhật maintenance status
    if (dbStatus === "in_service") {
      const maintenance = await Maintenance.findByBookingId(id);
      if (maintenance) {
        await Maintenance.updateStatus(maintenance.id, 'in_progress');
      }
    }

    // Nếu status là "Đã hoàn thành", cập nhật maintenance
    if (dbStatus === "completed") {
      const maintenance = await Maintenance.findByBookingId(id);
      if (maintenance) {
        await Maintenance.complete(maintenance.id, {
          actual_cost: booking.total_amount
        });
      }

      // ✅ Tạo payment khi hoàn thành (nếu chưa có)
      const existingPayment = await Payment.findByBookingId(id);

      if (!existingPayment) {
        const method = booking.payment_method === "bank_transfer" ? "bank_transfer" : "cash";
        const paymentCode = method === "bank_transfer" ? `GARA_${id}_${Date.now()}` : null;

        const created = await Payment.create({
          booking_id: id,
          maintenance_id: maintenance?.id || null,
          user_id: booking.user_id,
          amount: booking.total_amount,
          payment_method: method,
          payment_status: "pending",
          payment_code: paymentCode,
          notes: null,
        });

        if (method === "bank_transfer") {
          const bankCode = process.env.BANK_CODE || "TPB";
          const accountNo = process.env.BANK_ACCOUNT;
          const accountName = process.env.BANK_NAME;

          const qrUrl =
            `https://img.vietqr.io/image/${bankCode}-${accountNo}-compact2.png` +
            `?amount=${encodeURIComponent(created.amount)}` +
            `&addInfo=${encodeURIComponent(paymentCode)}` +
            `&accountName=${encodeURIComponent(accountName)}`;

          await Payment.updateQrUrl(created.id, qrUrl);
        }
      }
    }

    res.json({
      message: "Cập nhật trạng thái thành công!",
      booking: { id, status: mapStatusToVietnamese(dbStatus) }
    });
  } catch (error) {
    console.error("❌ Lỗi updateBookingStatus:", error);
    res.status(500).json({ message: "Lỗi khi cập nhật trạng thái!", error: error.message });
  }
};

// Cập nhật booking (Admin)
export const updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ message: "Booking không tồn tại" });
    }

    if (updateData.status) {
      updateData.status = mapStatusToEnglish(updateData.status);
    }

    await Booking.update(id, {
      ...booking,
      ...updateData
    });

    res.json({ message: "Cập nhật booking thành công!" });
  } catch (error) {
    console.error("❌ Lỗi updateBooking:", error);
    res.status(500).json({ message: "Lỗi khi cập nhật!", error: error.message });
  }
};

// Xóa booking (Admin)
export const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ message: "Booking không tồn tại" });
    }

    await Booking.delete(id);
    res.json({ message: "Xóa booking thành công!" });
  } catch (error) {
    console.error("❌ Lỗi deleteBooking:", error);
    res.status(500).json({ message: "Lỗi khi xóa!", error: error.message });
  }
};

// Hủy booking (User - chỉ được hủy booking của mình)
export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ message: "Booking không tồn tại" });
    }

    // Kiểm tra quyền
    if (booking.user_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: "Bạn không có quyền hủy booking này" });
    }

    // Chỉ cho phép hủy khi đang ở trạng thái pending hoặc confirmed
    if (!['pending', 'confirmed'].includes(booking.status)) {
      return res.status(400).json({ message: "Không thể hủy booking ở trạng thái này" });
    }

    await Booking.updateStatus(id, 'cancelled');
    res.json({ message: "Hủy booking thành công!" });
  } catch (error) {
    console.error("❌ Lỗi cancelBooking:", error);
    res.status(500).json({ message: "Lỗi khi hủy booking!", error: error.message });
  }
};
