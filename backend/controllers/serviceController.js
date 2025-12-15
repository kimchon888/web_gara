// backend/controllers/serviceController.js
import Service from "../models/Service.js";

// Lấy tất cả dịch vụ (có thể filter)
export const getServices = async (req, res) => {
  try {
    const { category, active } = req.query;
    const filters = {};
    
    if (category) {
      filters.category = category;
    }
    
    if (active !== undefined) {
      filters.is_active = active === 'true';
    }

    const services = await Service.findAll(filters);
    res.json(services);
  } catch (error) {
    console.error("❌ Lỗi getServices:", error);
    res.status(500).json({ message: "Lỗi khi lấy danh sách dịch vụ!", error: error.message });
  }
};

// Lấy dịch vụ active (cho user booking)
export const getActiveServices = async (req, res) => {
  try {
    const services = await Service.findAll({ is_active: true });
    
    // Nhóm theo category
    const groupedServices = services.reduce((acc, service) => {
      const category = service.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(service);
      return acc;
    }, {});

    res.json({
      services,
      grouped: groupedServices
    });
  } catch (error) {
    console.error("❌ Lỗi getActiveServices:", error);
    res.status(500).json({ message: "Lỗi khi lấy danh sách dịch vụ!", error: error.message });
  }
};

// Lấy dịch vụ theo ID
export const getServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await Service.findById(id);
    
    if (!service) {
      return res.status(404).json({ message: "Dịch vụ không tồn tại" });
    }
    
    res.json(service);
  } catch (error) {
    console.error("❌ Lỗi getServiceById:", error);
    res.status(500).json({ message: "Lỗi khi lấy chi tiết dịch vụ!", error: error.message });
  }
};

// Tạo dịch vụ mới (Admin)
export const createService = async (req, res) => {
  try {
    const { name, description, price, duration, category, is_active } = req.body;

    // Validation
    if (!name || !price) {
      return res.status(400).json({ message: "Vui lòng nhập tên và giá dịch vụ" });
    }

    if (price < 0) {
      return res.status(400).json({ message: "Giá dịch vụ không hợp lệ" });
    }

    const validCategories = ['maintenance', 'repair', 'inspection', 'washing'];
    if (category && !validCategories.includes(category)) {
      return res.status(400).json({ 
        message: "Danh mục không hợp lệ",
        validCategories 
      });
    }

    const service = await Service.create({
      name,
      description: description || null,
      price,
      duration: duration || 60,
      category: category || 'maintenance',
      is_active: is_active !== undefined ? is_active : true
    });

    res.status(201).json({
      message: "Tạo dịch vụ thành công!",
      service
    });
  } catch (error) {
    console.error("❌ Lỗi createService:", error);
    res.status(500).json({ message: "Lỗi khi tạo dịch vụ!", error: error.message });
  }
};

// Cập nhật dịch vụ (Admin)
export const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, duration, category, is_active } = req.body;

    const service = await Service.findById(id);
    if (!service) {
      return res.status(404).json({ message: "Dịch vụ không tồn tại" });
    }

    // Validation
    if (!name || !price) {
      return res.status(400).json({ message: "Vui lòng nhập tên và giá dịch vụ" });
    }

    if (price < 0) {
      return res.status(400).json({ message: "Giá dịch vụ không hợp lệ" });
    }

    await Service.update(id, {
      name,
      description: description || null,
      price,
      duration: duration || 60,
      category: category || service.category,
      is_active: is_active !== undefined ? is_active : service.is_active
    });

    res.json({ message: "Cập nhật dịch vụ thành công!" });
  } catch (error) {
    console.error("❌ Lỗi updateService:", error);
    res.status(500).json({ message: "Lỗi khi cập nhật dịch vụ!", error: error.message });
  }
};

// Xóa dịch vụ (Admin)
export const deleteService = async (req, res) => {
  try {
    const { id } = req.params;

    const service = await Service.findById(id);
    if (!service) {
      return res.status(404).json({ message: "Dịch vụ không tồn tại" });
    }

    await Service.delete(id);
    res.json({ message: "Xóa dịch vụ thành công!" });
  } catch (error) {
    console.error("❌ Lỗi deleteService:", error);
    // Kiểm tra lỗi foreign key
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({ 
        message: "Không thể xóa dịch vụ đã được sử dụng trong booking. Hãy vô hiệu hóa thay vì xóa." 
      });
    }
    res.status(500).json({ message: "Lỗi khi xóa dịch vụ!", error: error.message });
  }
};

// Toggle trạng thái active (Admin)
export const toggleServiceStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const service = await Service.findById(id);
    if (!service) {
      return res.status(404).json({ message: "Dịch vụ không tồn tại" });
    }

    await Service.update(id, {
      ...service,
      is_active: !service.is_active
    });

    res.json({ 
      message: `Đã ${!service.is_active ? 'kích hoạt' : 'vô hiệu hóa'} dịch vụ!`,
      is_active: !service.is_active
    });
  } catch (error) {
    console.error("❌ Lỗi toggleServiceStatus:", error);
    res.status(500).json({ message: "Lỗi khi cập nhật trạng thái!", error: error.message });
  }
};

// Lấy thống kê dịch vụ (Admin)
export const getServiceStats = async (req, res) => {
  try {
    const stats = await Service.getStats();
    res.json(stats);
  } catch (error) {
    console.error("❌ Lỗi getServiceStats:", error);
    res.status(500).json({ message: "Lỗi khi lấy thống kê!", error: error.message });
  }
};
