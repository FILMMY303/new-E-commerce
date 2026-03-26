import { useState } from "react";
import { toast } from "react-toastify";
import useEcomStore from "../../store/ecom-store";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, Mail, Lock, ArrowRight } from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const actionLogin = useEcomStore((state) => state.actionLogin);
  const [form, setForm] = useState({ email: "", password: "" });

  const handleOnChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await actionLogin(form);
      const role = res.data.payload.role;
      toast.success("ยินดีต้อนรับกลับ!");
      if (role === "admin" || role === "owner") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) {
      const errMsg = err.response?.data?.message;
      toast.error(errMsg);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 to-primary-900 flex-col items-center justify-center p-12 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-white/5 -translate-y-32 translate-x-32" />
        <div className="absolute bottom-0 left-0 h-48 w-48 rounded-full bg-accent-500/20 translate-y-24 -translate-x-24" />
        <div className="relative z-10 text-center">
          <div className="flex justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20">
              <ShoppingBag size={32} />
            </div>
          </div>
          <h1 className="text-3xl font-extrabold mb-3">FilmShopDev</h1>
          <p className="text-primary-200 text-base leading-relaxed max-w-xs">
            ร้านค้าออนไลน์คุณภาพ ช็อปสินค้าได้ทุกที่ทุกเวลา
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 items-center justify-center bg-surface-50 px-6 py-12">
        <div className="w-full max-w-md">
          <div className="card p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-extrabold text-slate-900">ยินดีต้อนรับกลับ</h2>
              <p className="text-slate-500 text-sm mt-1">เข้าสู่ระบบเพื่อดำเนินการต่อ</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">อีเมล</label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    placeholder="your@email.com"
                    className="input-field pl-10"
                    onChange={handleOnChange}
                    name="email"
                    type="email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">รหัสผ่าน</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    placeholder="••••••••"
                    className="input-field pl-10"
                    onChange={handleOnChange}
                    name="password"
                    type="password"
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary w-full justify-center gap-2 py-3 text-base mt-2">
                เข้าสู่ระบบ
                <ArrowRight size={16} />
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between text-sm">
              <Link to="/forgot-password" className="text-primary-600 hover:underline font-medium">
                ลืมรหัสผ่าน?
              </Link>
              <Link to="/register" className="text-primary-600 hover:underline font-medium">
                สมัครสมาชิกใหม่
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
