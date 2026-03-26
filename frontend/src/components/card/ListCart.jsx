import React from "react";
import { ListCheck, ArrowRight, ShoppingBag } from "lucide-react";
import useEcomStore from "../../store/ecom-store";
import { Link, useNavigate } from "react-router-dom";
import { createUserCart } from "../../api/user";
import { toast } from "react-toastify";
import { numberFormat } from "../../utils/number";

const ListCart = () => {
  const cart = useEcomStore((state) => state.carts);
  const user = useEcomStore((s) => s.user);
  const token = useEcomStore((s) => s.token);
  const getTotalPrice = useEcomStore((state) => state.getTotalPrice);
  const navigate = useNavigate();

  const handleSaveCart = async () => {
    await createUserCart(token, { cart })
      .then((res) => {
        toast.success("บันทึกตะกร้าเรียบร้อยแล้ว", { position: "top-center" });
        navigate("/checkout");
      })
      .catch((err) => {
        toast.warning(err.response.data.message);
      });
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl py-20 flex flex-col items-center text-slate-400">
        <ShoppingBag size={56} strokeWidth={1} className="mb-4" />
        <p className="text-lg font-semibold">ตะกร้าสินค้าว่างเปล่า</p>
        <Link to="/shop" className="mt-4 btn-primary">เลือกซื้อสินค้า</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <ListCheck size={24} className="text-primary-600" />
        <h1 className="text-2xl font-bold text-slate-900">รายการสินค้า <span className="text-primary-600">{cart.length}</span> รายการ</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cart items */}
        <div className="lg:col-span-2 space-y-3">
          {cart.map((item, index) => (
            <div key={index} className="card p-4">
              <div className="flex gap-4 items-center">
                {item.images && item.images.length > 0 ? (
                  <img className="w-20 h-20 rounded-xl object-cover flex-shrink-0" src={item.images[0].url} alt={item.title} />
                ) : (
                  <div className="w-20 h-20 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 text-xs flex-shrink-0">
                    No Image
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-800">{item.title}</p>
                  <p className="text-sm text-slate-500">{numberFormat(item.price)} x {item.count} ชิ้น</p>
                </div>
                <p className="font-bold text-primary-600 flex-shrink-0">{numberFormat(item.price * item.count)}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card p-5 space-y-4 sticky top-20">
            <h2 className="font-bold text-slate-900 text-lg">สรุปคำสั่งซื้อ</h2>
            <hr className="border-slate-100" />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>ราคาสินค้า ({cart.length} รายการ)</span>
                <span>{numberFormat(getTotalPrice())}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>ค่าจัดส่ง</span>
                <span className="text-emerald-600 font-medium">ฟรี</span>
              </div>
            </div>

            <hr className="border-slate-100" />
            <div className="flex justify-between font-bold text-lg">
              <span>รวมสุทธิ</span>
              <span className="text-primary-600">{numberFormat(getTotalPrice())}</span>
            </div>

            {user ? (
              <button
                disabled={cart.length < 1}
                onClick={handleSaveCart}
                className="btn-primary w-full justify-center gap-2 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ยืนยันคำสั่งซื้อ
                <ArrowRight size={16} />
              </button>
            ) : (
              <Link to="/login">
                <button className="btn-primary w-full justify-center gap-2 py-3">
                  เข้าสู่ระบบเพื่อสั่งซื้อ
                  <ArrowRight size={16} />
                </button>
              </Link>
            )}

            <Link to="/shop" className="block text-center text-sm text-slate-500 hover:text-primary-600">
              ← ช็อปต่อ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListCart;
