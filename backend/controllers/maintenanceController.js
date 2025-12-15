// controllers/maintenanceController.js
import Maintenance from "../models/Maintenance.js";
import Booking from "../models/Booking.js";

// Helper để map status
const mapStatusToVietnamese = (status) => {
  const map = {
    'pending': 'Chờ xử lý',
    'in_progress': 'Đang xử lý',
    'completed': 'Đã hoàn thành',
    'cancelled': 'Đã hủy'
  };
  return map[status] || status;
};

const mapStatusToEnglish = (status) => {
  const map = {
    'Chờ xử lý': 'pending',
    'Đang xử lý': 'in_progress',
    'Đã hoàn thành': 'completed',
    'Đã hủy': 'cancelled'
  };
  return map[status] || status;
};

// 🟢 Lấy tất cả lịch bảo dưỡng
export const getAll = async (req, res) => {
  try {
    const data = await Maintenance.findAll();
    const formattedData = data.map(m => ({
      ...m,
      status: mapStatusToVietnamese(m.status)
    }));
    res.json(formattedData);
  } catch (err) {
    console.error("❌ Lỗi getAll:", err);
    res.status(500).json({ message: "Lỗi khi lấy danh sách bảo dưỡng!" });
  }
};

// 🟢 Lấy chi tiết theo ID
export const getById = async (req, res) => {
  try {
    const item = await Maintenance.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Không tìm thấy!" });
    
    res.json({
      ...item,
      status: mapStatusToVietnamese(item.status)
    });
  } catch (err) {
    console.error("❌ Lỗi getById:", err);
    res.status(500).json({ message: "Lỗi khi lấy chi tiết!" });
  }
};

// 🟢 Tạo mới
export const create = async (req, res) => {
  try {
    const data = req.body;
    if (data.status) {
      data.status = mapStatusToEnglish(data.status);
    }
    
    const result = await Maintenance.create(data);
    res.status(201).json({ 
      message: "Thêm bảo dưỡng thành công!", 
      id: result.id,
      maintenance: result
    });
  } catch (err) {
    console.error("❌ Lỗi create:", err);
    res.status(500).json({ message: "Không thể tạo bản ghi bảo dưỡng!" });
  }
};

// 🟢 Cập nhật thông tin
export const update = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    
    if (data.status) {
      data.status = mapStatusToEnglish(data.status);
    }
    
    await Maintenance.update(id, data);
    res.json({ message: "Cập nhật thành công!" });
  } catch (err) {
    console.error("❌ Lỗi update:", err);
    res.status(500).json({ message: "Không thể cập nhật!" });
  }
};

// 🟢 Cập nhật trạng thái
export const updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const validStatuses = ["Đã hoàn thành", "Đang xử lý", "Đã hủy", "Chờ xử lý",
                          "pending", "in_progress", "completed", "cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Trạng thái không hợp lệ!" });
    }
    
    const dbStatus = mapStatusToEnglish(status);
    const maintenance = await Maintenance.findById(id);
    
    if (!maintenance) {
      return res.status(404).json({ message: "Bản ghi không tồn tại!" });
    }
    
    if (dbStatus === 'completed') {
      await Maintenance.complete(id, {
        actual_cost: maintenance.actual_cost || 0
      });
      
      // Cập nhật booking status
      if (maintenance.booking_id) {
        await Booking.updateStatus(maintenance.booking_id, 'completed');
      }
    } else {
      await Maintenance.updateStatus(id, dbStatus);
    }
    
    res.json({ 
      message: "Cập nhật trạng thái thành công!",
      status: mapStatusToVietnamese(dbStatus)
    });
  } catch (err) {
    console.error("❌ Lỗi updateStatus:", err);
    res.status(500).json({ message: "Không thể cập nhật trạng thái!" });
  }
};

// 🟢 Hoàn thành bảo dưỡng với ghi chú và chi phí
export const complete = async (req, res) => {
  try {
    const { id } = req.params;
    const { mechanic_notes, actual_cost } = req.body;
    
    const maintenance = await Maintenance.findById(id);
    if (!maintenance) {
      return res.status(404).json({ message: "Bản ghi không tồn tại!" });
    }
    
    await Maintenance.complete(id, {
      mechanic_notes,
      actual_cost: actual_cost || 0
    });
    
    // Cập nhật booking status
    if (maintenance.booking_id) {
      await Booking.updateStatus(maintenance.booking_id, 'completed');
    }
    
    res.json({ message: "Hoàn thành bảo dưỡng thành công!" });
  } catch (err) {
    console.error("❌ Lỗi complete:", err);
    res.status(500).json({ message: "Không thể hoàn thành bảo dưỡng!" });
  }
};

// 🟢 Xóa
export const remove = async (req, res) => {
  try {
    await Maintenance.delete(req.params.id);
    res.json({ message: "Đã xóa thành công!" });
  } catch (err) {
    console.error("❌ Lỗi remove:", err);
    res.status(500).json({ message: "Không thể xóa bản ghi!" });
  }
};

// 🟢 Lấy lịch của người dùng hiện tại
export const getByUser = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(400).json({ message: "Không tìm thấy thông tin người dùng!" });

    const data = await Maintenance.findByUserId(userId);
    const formattedData = data.map(m => ({
      ...m,
      status: mapStatusToVietnamese(m.status)
    }));
    
    res.json(formattedData);
  } catch (err) {
    console.error("❌ Lỗi getByUser:", err);
    res.status(500).json({ message: "Không thể lấy dữ liệu người dùng!" });
  }
};

// 🟢 Lấy thống kê
export const getStats = async (req, res) => {
  try {
    const statusCounts = await Maintenance.countByStatus();
    const totalRevenue = await Maintenance.getTotalRevenue();
    const recent = await Maintenance.getRecent(5);
    
    res.json({
      statusCounts: statusCounts.map(s => ({
        status: mapStatusToVietnamese(s.status),
        count: s.count
      })),
      totalRevenue,
      recentMaintenance: recent.map(m => ({
        ...m,
        status: mapStatusToVietnamese(m.status)
      }))
    });
  } catch (err) {
    console.error("❌ Lỗi getStats:", err);
    res.status(500).json({ message: "Không thể lấy thống kê!" });
  }
};
