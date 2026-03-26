import React from "react";
import BestSeller from "../components/home/BestSeller";
import NewProduct from "../components/home/NewProduct";
import { Link } from "react-router-dom";
import { ShoppingBag, Tag, Truck, Shield } from "lucide-react";

const Home = () => {
  return (
    <div className="min-h-screen">

      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-white blur-3xl"></div>
          <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-accent-400 blur-3xl"></div>
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-sm mb-4 border border-white/20">
              <Tag size={11} /> สินค้าใหม่มาถึงแล้ว
            </span>
            <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl mb-4">
              ช็อปสินค้าคุณภาพ<br />
              <span className="bg-gradient-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">
                ราคาดีที่สุด
              </span>
            </h1>
            <p className="text-lg text-primary-100 mb-8 leading-relaxed">
              คัดสรรสินค้าคุณภาพหลากหลายหมวดหมู่ ส่งตรงถึงมือคุณ พร้อมบริการหลังการขายที่เชื่อถือได้
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/shop" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-primary-700 shadow-lg hover:bg-primary-50 transition-all active:scale-95">
                <ShoppingBag size={16} />
                เลือกซื้อสินค้า
              </Link>
              <Link to="/register" className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-sm hover:bg-white/20 transition-all active:scale-95">
                สมัครสมาชิกฟรี
              </Link>
            </div>
          </div>
        </div>
        <svg className="absolute bottom-0 left-0 w-full text-surface-50" viewBox="0 0 1440 60" fill="currentColor" preserveAspectRatio="none">
          <path d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z" />
        </svg>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { icon: <Truck size={20} />, title: "จัดส่งรวดเร็ว", desc: "ส่งทั่วประเทศ" },
            { icon: <Shield size={20} />, title: "ของแท้ 100%", desc: "รับประกันสินค้า" },
            { icon: <Tag size={20} />, title: "ราคาพิเศษ", desc: "โปรโมชั่นทุกวัน" },
            { icon: <ShoppingBag size={20} />, title: "ช็อปง่าย", desc: "ชำระสะดวก" },
          ].map((f, i) => (
            <div key={i} className="card flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                {f.icon}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">{f.title}</p>
                <p className="text-xs text-slate-500">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary-600 mb-1">TOP PICKS</p>
            <h2 className="section-title">สินค้าขายดี</h2>
          </div>
          <Link to="/shop" className="text-sm font-medium text-primary-600 hover:underline">ดูทั้งหมด</Link>
        </div>
        <div className="rounded-3xl bg-gradient-to-br from-slate-50 to-primary-50 p-6 border border-slate-100">
          <BestSeller />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-8 pb-16">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent-500 mb-1">JUST ARRIVED</p>
            <h2 className="section-title">สินค้าใหม่ล่าสุด</h2>
          </div>
          <Link to="/shop" className="text-sm font-medium text-accent-500 hover:underline">ดูทั้งหมด</Link>
        </div>
        <div className="rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 p-6 border border-amber-100">
          <NewProduct />
        </div>
      </section>

    </div>
  );
};

export default Home;
