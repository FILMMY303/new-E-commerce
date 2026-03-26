import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import useEcomStore from "../store/ecom-store";
import { ChevronDown, ShoppingBag, User, LogOut, LayoutDashboard, Clock, Tag, Package } from "lucide-react";

function MainNav() {
  const carts = useEcomStore((s) => s.carts);
  const user = useEcomStore((s) => s.user);
  const logout = useEcomStore((s) => s.logout);

  const [isOpen, setIsOpen] = useState(false);

  const isStaff = user && ["admin", "owner"].includes(user.role);

  const navLinkClass = ({ isActive }) =>
    isActive
      ? "px-4 py-2 rounded-lg text-sm font-semibold text-primary-600 bg-primary-50"
      : "px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:text-primary-600 hover:bg-primary-50 transition-all";

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between">

          {/* Brand + Nav links */}
          <div className="flex items-center gap-2">
            <Link to="/" className="mr-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-accent-500">
                <ShoppingBag size={16} className="text-white" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent">
                FilmShopDev
              </span>
            </Link>

            <NavLink className={navLinkClass} to="/">หน้าหลัก</NavLink>
            <NavLink className={navLinkClass} to="/shop">ร้านค้า</NavLink>
            <NavLink className={navLinkClass} to="/cart">
              <span className="inline-flex items-center gap-1.5">
                ตะกร้า
                {carts.length > 0 && (
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-accent-500 text-[10px] font-bold text-white">
                    {carts.length}
                  </span>
                )}
              </span>
            </NavLink>
          </div>

          {/* Right side */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm hover:border-primary-300 hover:shadow-md transition-all"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-primary-400 to-accent-500 text-xs font-bold text-white">
                  {user.name?.[0]?.toUpperCase() || "U"}
                </div>
                <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-[100px] truncate">
                  {user.name || user.email}
                </span>
                <ChevronDown size={14} className={`text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>

              {isOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                  <div className="absolute right-0 top-12 z-50 w-56 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl">
                    <div className="border-b border-slate-100 px-3 py-2 mb-1">
                      <p className="text-xs text-slate-400">เข้าสู่ระบบในฐานะ</p>
                      <p className="text-sm font-semibold text-slate-800 truncate">{user.name || user.email}</p>
                    </div>
                    {[
                      { to: "/user/profile", icon: <User size={14} />, label: "โปรไฟล์" },
                      { to: "/user/coupons", icon: <Tag size={14} />, label: "คูปองของฉัน" },
                      { to: "/user/history", icon: <Clock size={14} />, label: "ประวัติคำสั่งซื้อ" },
                      { to: "/user/products", icon: <Package size={14} />, label: "สินค้าของฉัน" },
                    ].map(({ to, icon, label }) => (
                      <Link
                        key={to}
                        to={to}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-600"
                      >
                        <span className="text-slate-400">{icon}</span>
                        {label}
                      </Link>
                    ))}
                    {isStaff && (
                      <Link
                        to="/admin"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-600"
                      >
                        <span className="text-slate-400"><LayoutDashboard size={14} /></span>
                        แผงควบคุม Admin
                      </Link>
                    )}
                    <div className="border-t border-slate-100 mt-1 pt-1">
                      <button
                        onClick={() => { logout(); setIsOpen(false); }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut size={14} />
                        ออกจากระบบ
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <NavLink to="/register" className="btn-secondary">
                สมัครสมาชิก
              </NavLink>
              <NavLink to="/login" className="btn-primary">
                เข้าสู่ระบบ
              </NavLink>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default MainNav;
