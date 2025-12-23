import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://localhost:5000/api";

// Category names in Vietnamese
const categoryNames = {
  maintenance: "🔧 Bảo dưỡng",
  repair: "🛠️ Sửa chữa",
  inspection: "🔍 Kiểm tra",
  washing: "🚿 Rửa xe",
};

function Booking() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [services, setServices] = useState({});
  const [selectedServices, setSelectedServices] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("cash"); // cash | bank_transfer
  const [createdPayment, setCreatedPayment] = useState(null); // lưu payment + qr_url nếu có

  const [formData, setFormData] = useState({
    phone: "",
    car: "",
    license_plate: "",
    appointment_date: "",
    appointment_time: "09:00",
    notes: "",
  });

  const [errors, setErrors] = useState({});

  // Time slots
  const timeSlots = [
    "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "13:30", "14:00", "14:30", "15:00",
    "15:30", "16:00", "16:30", "17:00"
  ];

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const res = await axios.get(`${API_URL}/services/active`);
      setServices(res.data.grouped || {});
    } catch (error) {
      console.error("Error fetching services:", error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const toggleService = (service) => {
    setSelectedServices((prev) => {
      const exists = prev.find((s) => s.id === service.id);
      if (exists) {
        return prev.filter((s) => s.id !== service.id);
      }
      return [...prev, { ...service, quantity: 1 }];
    });
  };

  const updateQuantity = (serviceId, quantity) => {
    if (quantity < 1) return;
    setSelectedServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, quantity } : s))
    );
  };

  const calculateTotal = () => {
    return selectedServices.reduce(
      (total, s) => total + s.price * s.quantity,
      0
    );
  };

  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.phone) newErrors.phone = "Vui lòng nhập số điện thoại";
    else if (!/^0\d{9}$/.test(formData.phone))
      newErrors.phone = "Số điện thoại không hợp lệ";
    if (!formData.car) newErrors.car = "Vui lòng nhập thông tin xe";
    if (!formData.appointment_date)
      newErrors.appointment_date = "Vui lòng chọn ngày hẹn";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    if (selectedServices.length === 0) {
      alert("Vui lòng chọn ít nhất một dịch vụ");
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handlePrevStep = () => {
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = async () => {
    if (!validateStep1() || !validateStep2()) return;

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const appointmentDateTime = `${formData.appointment_date}T${formData.appointment_time}:00`;

      const bookingData = {
        phone: formData.phone,
        car: formData.car,
        license_plate: formData.license_plate,
        appointment_date: appointmentDateTime,
        notes: formData.notes,
        services: selectedServices.map((s) => ({
          id: s.id,
          quantity: s.quantity,
        })),
        payment_method: paymentMethod, // ✅ chỉ lưu loại phương thức
      };

      await axios.post(`${API_URL}/bookings`, bookingData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      alert("✅ Đặt lịch thành công!");
      navigate("/myAppointments");
    } catch (error) {
      const message = error.response?.data?.message || error.message || "Có lỗi xảy ra";
      alert("❌ " + message);
    } finally {
      setLoading(false);
    }
  };

  // Get minimum date (today)
  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  };

  // Get maximum date (30 days from now)
  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30);
    return maxDate.toISOString().split("T")[0];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🚗 Đặt lịch bảo dưỡng
          </h1>
          <p className="text-gray-600">
            Chào {user?.name}, hãy điền thông tin để đặt lịch
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                  step >= s
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {s}
              </div>
              {s < 3 && (
                <div
                  className={`w-20 h-1 mx-2 transition-all ${
                    step > s ? "bg-blue-600" : "bg-gray-200"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-center gap-4 text-sm text-gray-600 mb-8">
          <span className={step >= 1 ? "text-blue-600 font-medium" : ""}>
            Thông tin xe
          </span>
          <span className={step >= 2 ? "text-blue-600 font-medium" : ""}>
            Chọn dịch vụ
          </span>
          <span className={step >= 3 ? "text-blue-600 font-medium" : ""}>
            Xác nhận
          </span>
        </div>

        {/* Step 1: Vehicle Information */}
        {step === 1 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-fadeIn">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <span className="text-3xl">🚙</span> Thông tin xe và lịch hẹn
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Số điện thoại <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="0901234567"
                  className={`w-full px-4 py-3 rounded-xl border ${
                    errors.phone ? "border-red-500" : "border-gray-300"
                  } focus:ring-2 focus:ring-blue-400 focus:border-transparent transition`}
                />
                {errors.phone && (
                  <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                )}
              </div>

              {/* Car */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Loại xe <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="car"
                  value={formData.car}
                  onChange={handleInputChange}
                  placeholder="VD: Honda City 2020"
                  className={`w-full px-4 py-3 rounded-xl border ${
                    errors.car ? "border-red-500" : "border-gray-300"
                  } focus:ring-2 focus:ring-blue-400 focus:border-transparent transition`}
                />
                {errors.car && (
                  <p className="text-red-500 text-sm mt-1">{errors.car}</p>
                )}
              </div>

              {/* License Plate */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Biển số xe
                </label>
                <input
                  type="text"
                  name="license_plate"
                  value={formData.license_plate}
                  onChange={handleInputChange}
                  placeholder="VD: 30A-12345"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-400 focus:border-transparent transition"
                />
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ngày hẹn <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="appointment_date"
                  value={formData.appointment_date}
                  onChange={handleInputChange}
                  min={getMinDate()}
                  max={getMaxDate()}
                  className={`w-full px-4 py-3 rounded-xl border ${
                    errors.appointment_date ? "border-red-500" : "border-gray-300"
                  } focus:ring-2 focus:ring-blue-400 focus:border-transparent transition`}
                />
                {errors.appointment_date && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.appointment_date}
                  </p>
                )}
              </div>

              {/* Time */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Giờ hẹn <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
                  {timeSlots.map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, appointment_time: time }))
                      }
                      className={`py-2 px-3 rounded-lg text-sm font-medium transition ${
                        formData.appointment_time === time
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ghi chú
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Mô tả vấn đề hoặc yêu cầu đặc biệt..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-400 focus:border-transparent transition resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end mt-8">
              <button
                type="button"
                onClick={handleNextStep}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-medium transition transform hover:scale-105 flex items-center gap-2"
              >
                Tiếp theo <span>→</span>
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Select Services */}
        {step === 2 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-fadeIn">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <span className="text-3xl">🛠️</span> Chọn dịch vụ
            </h2>

            {Object.keys(services).length === 0 ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-500">Đang tải dịch vụ...</p>
              </div>
            ) : (
              <div className="space-y-6">
                {Object.entries(services).map(([category, serviceList]) => (
                  <div key={category}>
                    <h3 className="text-lg font-semibold text-gray-700 mb-3">
                      {categoryNames[category] || category}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {serviceList.map((service) => {
                        const selected = selectedServices.find(
                          (s) => s.id === service.id
                        );
                        return (
                          <div
                            key={service.id}
                            onClick={() => toggleService(service)}
                            className={`p-4 rounded-xl border-2 cursor-pointer transition ${
                              selected
                                ? "border-blue-500 bg-blue-50"
                                : "border-gray-200 hover:border-blue-300"
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <h4 className="font-medium text-gray-800">
                                  {service.name}
                                </h4>
                                {service.description && (
                                  <p className="text-sm text-gray-500 mt-1">
                                    {service.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-3 mt-2">
                                  <span className="text-blue-600 font-bold">
                                    {Number(service.price).toLocaleString()}đ
                                  </span>
                                  <span className="text-xs text-gray-400">
                                    ~{service.duration} phút
                                  </span>
                                </div>
                              </div>
                              <div
                                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                                  selected
                                    ? "border-blue-500 bg-blue-500"
                                    : "border-gray-300"
                                }`}
                              >
                                {selected && (
                                  <svg
                                    className="w-4 h-4 text-white"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                )}
                              </div>
                            </div>

                            {/* Quantity selector */}
                            {selected && (
                              <div
                                className="flex items-center gap-3 mt-3 pt-3 border-t border-blue-200"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span className="text-sm text-gray-600">
                                  Số lượng:
                                </span>
                                <div className="flex items-center">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuantity(service.id, selected.quantity - 1)
                                    }
                                    className="w-8 h-8 rounded-l-lg bg-gray-200 hover:bg-gray-300 font-bold"
                                  >
                                    -
                                  </button>
                                  <span className="w-10 h-8 flex items-center justify-center bg-white border-y">
                                    {selected.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuantity(service.id, selected.quantity + 1)
                                    }
                                    className="w-8 h-8 rounded-r-lg bg-gray-200 hover:bg-gray-300 font-bold"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Selected Summary */}
            {selectedServices.length > 0 && (
              <div className="mt-6 p-4 bg-green-50 rounded-xl border border-green-200">
                <div className="flex justify-between items-center">
                  <span className="text-green-800 font-medium">
                    Đã chọn {selectedServices.length} dịch vụ
                  </span>
                  <span className="text-green-800 font-bold text-xl">
                    {calculateTotal().toLocaleString()}đ
                  </span>
                </div>
              </div>
            )}

            <div className="flex justify-between mt-8">
              <button
                type="button"
                onClick={handlePrevStep}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-8 py-3 rounded-xl font-medium transition"
              >
                ← Quay lại
              </button>
              <button
                type="button"
                onClick={handleNextStep}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-medium transition transform hover:scale-105 flex items-center gap-2"
              >
                Tiếp theo <span>→</span>
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Confirmation */}
        {step === 3 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-fadeIn">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <span className="text-3xl">✅</span> Xác nhận đặt lịch
            </h2>

            <div className="space-y-6">
              {/* Customer Info */}
              <div className="bg-gray-50 rounded-xl p-5">
                <h3 className="font-semibold text-gray-700 mb-3">
                  Thông tin khách hàng
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Họ tên:</span>
                    <p className="font-medium">{user?.name}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Email:</span>
                    <p className="font-medium">{user?.email}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Điện thoại:</span>
                    <p className="font-medium">{formData.phone}</p>
                  </div>
                </div>
              </div>

              {/* Vehicle Info */}
              <div className="bg-gray-50 rounded-xl p-5">
                <h3 className="font-semibold text-gray-700 mb-3">
                  Thông tin xe & lịch hẹn
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Loại xe:</span>
                    <p className="font-medium">{formData.car}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Biển số:</span>
                    <p className="font-medium">
                      {formData.license_plate || "Chưa nhập"}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">Ngày hẹn:</span>
                    <p className="font-medium">
                      {new Date(formData.appointment_date).toLocaleDateString(
                        "vi-VN",
                        {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">Giờ hẹn:</span>
                    <p className="font-medium">{formData.appointment_time}</p>
                  </div>
                  {formData.notes && (
                    <div className="col-span-2">
                      <span className="text-gray-500">Ghi chú:</span>
                      <p className="font-medium">{formData.notes}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Services */}
              <div className="bg-gray-50 rounded-xl p-5">
                <h3 className="font-semibold text-gray-700 mb-3">
                  Dịch vụ đã chọn
                </h3>
                <div className="space-y-3">
                  {selectedServices.map((service) => (
                    <div
                      key={service.id}
                      className="flex justify-between items-center py-2 border-b border-gray-200 last:border-0"
                    >
                      <div>
                        <p className="font-medium">{service.name}</p>
                        <p className="text-sm text-gray-500">
                          {Number(service.price).toLocaleString()}đ x{" "}
                          {service.quantity}
                        </p>
                      </div>
                      <span className="font-bold text-blue-600">
                        {(service.price * service.quantity).toLocaleString()}đ
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment method */}
              <div className="bg-gray-50 rounded-xl p-5">
                <h3 className="font-semibold text-gray-700 mb-3">Phương thức thanh toán</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <label className={`p-4 rounded-xl border-2 cursor-pointer transition ${paymentMethod === "cash" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-blue-300"}`}>
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="cash"
                        checked={paymentMethod === "cash"}
                        onChange={() => setPaymentMethod("cash")}
                      />
                      <div>
                        <p className="font-medium text-gray-800">Tiền mặt</p>
                        <p className="text-sm text-gray-500">Thanh toán tại gara</p>
                      </div>
                    </div>
                  </label>

                  <label className={`p-4 rounded-xl border-2 cursor-pointer transition ${paymentMethod === "bank_transfer" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-blue-300"}`}>
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="bank_transfer"
                        checked={paymentMethod === "bank_transfer"}
                        onChange={() => setPaymentMethod("bank_transfer")}
                      />
                      <div>
                        <p className="font-medium text-gray-800">Chuyển khoản (VietQR)</p>
                        <p className="text-sm text-gray-500">Quét QR và chuyển đúng số tiền</p>
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Total */}
              <div className="bg-blue-600 text-white rounded-xl p-5">
                <div className="flex justify-between items-center">
                  <span className="text-lg">Tổng cộng:</span>
                  <span className="text-3xl font-bold">
                    {calculateTotal().toLocaleString()}đ
                  </span>
                </div>
                <p className="text-blue-200 text-sm mt-2">
                  * Thanh toán tại gara sau khi hoàn thành dịch vụ
                </p>
              </div>
            </div>

            <div className="flex justify-between mt-8">
              <button
                type="button"
                onClick={handlePrevStep}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-8 py-3 rounded-xl font-medium transition"
              >
                ← Quay lại
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className={`px-8 py-3 rounded-xl font-medium transition transform hover:scale-105 flex items-center gap-2 ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700 text-white"
                }`}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Đang xử lý...
                  </>
                ) : (
                  <>
                    <span>✓</span> Xác nhận đặt lịch
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

export default Booking;
