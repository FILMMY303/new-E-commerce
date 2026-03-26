import { useState } from "react";
import { saveOrder } from "../api/user";
import useEcomStore from "../store/ecom-store";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { numberFormat } from "../utils/number";

export default function CheckoutForm({ isSimulation = true, proofFile = null }) {
  const token = useEcomStore((state) => state.token);
  const clearCart = useEcomStore((state) => state.clearCart);
  const appliedCoupon = useEcomStore((state) => state.appliedCoupon);
  const getTotalPrice = useEcomStore((state) => state.getTotalPrice);

  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);

  const cartTotal = getTotalPrice();
  const couponDiscount = appliedCoupon?.discount || 0;
  const finalTotal = appliedCoupon?.finalTotal || cartTotal;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!proofFile) {
      toast.warning("กรุณาแนบหลักฐานการชำระเงินก่อนยืนยัน");
      return;
    }

    if (cartTotal <= 0) {
      toast.warning("ไม่พบสินค้าที่พร้อมชำระเงิน");
      return;
    }

    setIsLoading(true);
    
    // Simulation mode
    const mockPayload = {
      paymentIntent: {
        id: `sim_${Date.now()}`,
        amount: Math.round(finalTotal),
        status: isSimulation ? "pending_review" : "succeeded",
        currency: "thb"
      },
      proofFile: proofFile,
      couponCode: appliedCoupon?.coupon?.code || null,
    };

    try {
      const res = await saveOrder(token, mockPayload);
      if (res.data) {
        toast.success("บันทึกการชำระเงินสำเร็จ");
        clearCart();
        navigate("/user/history");
      } else {
        toast.error("การชำระเงินไม่สำเร็จ");
      }
    } catch (err) {
      console.log(err);
      toast.error("เกิดข้อผิดพลาดในการบันทึกคำสั่งซื้อ");
    }
    
    setIsLoading(false);
  };

  return (
    <>
      <form className="space-y-6" id="payment-form" onSubmit={handleSubmit}>
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-4">
          <p className="text-yellow-800">
            คุณกำลังอยู่ในโหมดจำลองการชำระเงิน ไม่จำเป็นต้องกรอกข้อมูลบัตรเครดิต
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">สรุปยอดก่อนชำระ</h2>
          <div className="mt-3 space-y-2 text-sm text-slate-600">
            <div className="flex justify-between">
              <span>ยอดรวมสินค้า</span>
              <span>{numberFormat(cartTotal)} บาท</span>
            </div>
            <div className="flex justify-between">
              <span>ส่วนลดคูปอง</span>
              <span className="text-emerald-700">-{numberFormat(couponDiscount)} บาท</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-semibold text-slate-900">
              <span>ยอดชำระสุทธิ</span>
              <span>{numberFormat(finalTotal)} บาท</span>
            </div>
          </div>
          {appliedCoupon?.coupon && (
            <p className="mt-3 text-sm text-slate-500">ใช้คูปอง {appliedCoupon.coupon.code} แล้ว</p>
          )}
        </div>
        
        <button
          className="stripe-button"
          disabled={isLoading}
          id="submit"
        >
          <span id="button-text">
            {isLoading ? (
              <div className="spinner" id="spinner"></div>
            ) : (
              <div className="bg-blue-500 text-white px-4 py-2 rounded-md">ยืนยันการชำระเงิน (จำลอง)</div>
            )}
          </span>
        </button>
        {/* Show any error or success messages */}
      </form>
    </>
  );
}
