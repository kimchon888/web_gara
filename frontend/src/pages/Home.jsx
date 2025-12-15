import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Home() {
  const { user } = useAuth();

  const services = [
    { icon: "🔧", title: "Bảo dưỡng định kỳ", desc: "Thay dầu, lọc gió, kiểm tra tổng quát" },
    { icon: "🛠️", title: "Sửa chữa", desc: "Sửa chữa động cơ, hộp số, hệ thống điện" },
    { icon: "🔍", title: "Kiểm tra & Chẩn đoán", desc: "Kiểm tra toàn diện với thiết bị hiện đại" },
    { icon: "🚿", title: "Rửa xe & Chăm sóc", desc: "Rửa xe, đánh bóng, vệ sinh nội thất" },
  ];

  const features = [
    { icon: "📅", title: "Đặt lịch online 24/7", desc: "Đặt lịch mọi lúc, mọi nơi" },
    { icon: "👨‍🔧", title: "Thợ chuyên nghiệp", desc: "Đội ngũ kỹ thuật viên giàu kinh nghiệm" },
    { icon: "💰", title: "Giá cả minh bạch", desc: "Báo giá chi tiết, không phát sinh" },
    { icon: "⚡", title: "Nhanh chóng", desc: "Phục vụ nhanh, đúng hẹn" },
  ];

  const stats = [
    { number: "10K+", label: "Khách hàng tin tưởng" },
    { number: "50K+", label: "Xe đã bảo dưỡng" },
    { number: "15+", label: "Năm kinh nghiệm" },
    { number: "99%", label: "Khách hàng hài lòng" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyem0wLTR2Mkgy0djLTJoMTJ6bTAtMjBWMkgyNHYySDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-30"></div>
        <div className="container mx-auto px-4 py-20 md:py-32 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm mb-6">
              <span className="animate-pulse">🟢</span> Đang hoạt động - Đặt lịch ngay
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              🚗 Gara <span className="text-yellow-400">Auto Pro</span>
              <br />
              <span className="text-2xl md:text-4xl font-normal text-blue-200">
                Chăm sóc xe của bạn như chính xe của chúng tôi
              </span>
            </h1>
            <p className="text-lg md:text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
              Hệ thống đặt lịch và quản lý bảo dưỡng xe hiện đại. Đặt lịch dễ dàng, 
              theo dõi tiến độ, thanh toán tiện lợi.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link
                to="/booking"
                className="bg-yellow-500 hover:bg-yellow-400 text-gray-900 px-8 py-4 rounded-xl shadow-lg font-bold text-lg transition-all hover:scale-105 flex items-center justify-center gap-2"
              >
                <span>📅</span> Đặt lịch ngay
              </Link>
              {!user ? (
                <Link
                  to="/login"
                  className="bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white px-8 py-4 rounded-xl font-medium text-lg transition-all border border-white/30"
                >
                  Đăng nhập
                </Link>
              ) : (
                <Link
                  to="/my-appointments"
                  className="bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white px-8 py-4 rounded-xl font-medium text-lg transition-all border border-white/30"
                >
                  Lịch hẹn của tôi
                </Link>
              )}
            </div>
          </div>
        </div>
        {/* Wave decoration */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#F9FAFB"/>
          </svg>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center">
                <p className="text-3xl md:text-4xl font-bold text-blue-600">{stat.number}</p>
                <p className="text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Dịch vụ của chúng tôi
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Cung cấp đầy đủ các dịch vụ chăm sóc và bảo dưỡng xe với chất lượng hàng đầu
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, idx) => (
              <div
                key={idx}
                className="bg-gradient-to-br from-gray-50 to-white p-6 rounded-2xl border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="text-5xl mb-4">{service.icon}</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{service.title}</h3>
                <p className="text-gray-600">{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Tại sao chọn chúng tôi?
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Với nhiều năm kinh nghiệm và đội ngũ chuyên nghiệp, chúng tôi cam kết mang đến dịch vụ tốt nhất
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-lg transition-all"
              >
                <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center text-3xl mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Sẵn sàng chăm sóc xe của bạn?
          </h2>
          <p className="text-blue-100 mb-8 max-w-xl mx-auto">
            Đặt lịch ngay hôm nay để được phục vụ nhanh chóng và chuyên nghiệp
          </p>
          <Link
            to="/booking"
            className="inline-flex items-center gap-2 bg-white text-blue-600 px-8 py-4 rounded-xl shadow-lg font-bold text-lg hover:bg-gray-100 transition-all hover:scale-105"
          >
            <span>🚀</span> Đặt lịch miễn phí
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-white text-xl font-bold mb-4">🚗 Auto Pro Gara</h3>
              <p className="text-sm">
                Hệ thống quản lý và đặt lịch bảo dưỡng xe hàng đầu Việt Nam
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Dịch vụ</h4>
              <ul className="space-y-2 text-sm">
                <li>Bảo dưỡng định kỳ</li>
                <li>Sửa chữa</li>
                <li>Kiểm tra</li>
                <li>Rửa xe</li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Liên kết</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/booking" className="hover:text-white">Đặt lịch</Link></li>
                <li><Link to="/login" className="hover:text-white">Đăng nhập</Link></li>
                <li><Link to="/register" className="hover:text-white">Đăng ký</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Liên hệ</h4>
              <ul className="space-y-2 text-sm">
                <li>📍 123 Đường ABC, Quận XYZ, TP.HCM</li>
                <li>📞 0901 234 567</li>
                <li>✉️ info@autopro.vn</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
            <p>&copy; 2024 Auto Pro Gara. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
