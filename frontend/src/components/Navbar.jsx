import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

function Navbar() {
  const { isLoggedIn, user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminDropdownOpen, setAdminDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  const adminLinks = [
    { path: "/admin/dashboard", label: "📊 Dashboard", icon: "📊" },
    { path: "/admin/bookings", label: "📋 Quản lý đặt lịch", icon: "📋" },
    { path: "/admin/services", label: "🛠️ Dịch vụ", icon: "🛠️" },
    { path: "/admin/payments", label: "💰 Thanh toán", icon: "💰" },
    { path: "/admin/users", label: "👥 Người dùng", icon: "👥" },
  ];

  return (
    <nav className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div
            className="font-bold text-xl cursor-pointer hover:text-blue-200 transition text-white flex items-center gap-2"
            onClick={() => navigate("/")}
          >
            🚗 <span className="hidden sm:inline">Auto Pro Gara</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4 text-white">
            <Link
              to="/"
              className={`px-3 py-2 rounded-lg transition ${
                isActive("/") ? "bg-white/20" : "hover:bg-white/10"
              }`}
            >
              Trang chủ
            </Link>

            {isLoggedIn ? (
              <>
                <Link
                  to="/booking"
                  className={`px-3 py-2 rounded-lg transition ${
                    isActive("/booking") ? "bg-white/20" : "hover:bg-white/10"
                  }`}
                >
                  📅 Đặt lịch
                </Link>
                <Link
                  to="/my-appointments"
                  className={`px-3 py-2 rounded-lg transition ${
                    isActive("/my-appointments") ? "bg-white/20" : "hover:bg-white/10"
                  }`}
                >
                  📋 Lịch hẹn
                </Link>

                {/* Admin Dropdown */}
                {isAdmin() && (
                  <div className="relative">
                    <button
                      onClick={() => setAdminDropdownOpen(!adminDropdownOpen)}
                      className={`px-3 py-2 rounded-lg transition flex items-center gap-1 ${
                        location.pathname.startsWith("/admin") ? "bg-white/20" : "hover:bg-white/10"
                      }`}
                    >
                      👑 Quản trị
                      <svg className={`w-4 h-4 transition ${adminDropdownOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    {adminDropdownOpen && (
                      <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-xl py-2 text-gray-700">
                        {adminLinks.map((link) => (
                          <Link
                            key={link.path}
                            to={link.path}
                            onClick={() => setAdminDropdownOpen(false)}
                            className={`block px-4 py-2 hover:bg-gray-100 transition ${
                              isActive(link.path) ? "bg-blue-50 text-blue-600" : ""
                            }`}
                          >
                            {link.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-3 border-l border-blue-400/50 pl-4 ml-2">
                  <div className="text-sm text-right">
                    <p className="font-medium">{user?.name}</p>
                    {isAdmin() && (
                      <p className="text-yellow-300 text-xs">Admin</p>
                    )}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="bg-red-500 hover:bg-red-600 px-4 py-1.5 rounded-lg transition text-sm font-medium"
                  >
                    Đăng xuất
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hover:bg-white/10 px-4 py-2 rounded-lg transition"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="bg-white text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-50 transition font-medium"
                >
                  Đăng ký
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-white p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 text-white">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-4 py-2 rounded-lg ${isActive("/") ? "bg-white/20" : ""}`}
            >
              🏠 Trang chủ
            </Link>
            
            {isLoggedIn ? (
              <>
                <Link
                  to="/booking"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-4 py-2 rounded-lg ${isActive("/booking") ? "bg-white/20" : ""}`}
                >
                  📅 Đặt lịch
                </Link>
                <Link
                  to="/my-appointments"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-4 py-2 rounded-lg ${isActive("/my-appointments") ? "bg-white/20" : ""}`}
                >
                  📋 Lịch hẹn của tôi
                </Link>
                
                {isAdmin() && (
                  <div className="border-t border-white/20 mt-2 pt-2">
                    <p className="px-4 py-1 text-yellow-300 text-sm font-medium">👑 Quản trị</p>
                    {adminLinks.map((link) => (
                      <Link
                        key={link.path}
                        to={link.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`block px-4 py-2 rounded-lg ${isActive(link.path) ? "bg-white/20" : ""}`}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                )}
                
                <div className="border-t border-white/20 mt-2 pt-2 px-4">
                  <p className="text-sm mb-2">👤 {user?.name}</p>
                  <button
                    onClick={handleLogout}
                    className="w-full bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition text-sm font-medium"
                  >
                    Đăng xuất
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-2 mt-2 px-4">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center border border-white px-4 py-2 rounded-lg"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center bg-white text-blue-700 px-4 py-2 rounded-lg font-medium"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
