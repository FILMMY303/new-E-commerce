// rafce
import { useState, useEffect } from "react";
import { listUserCart, saveAddress } from "../../api/user";
import useEcomStore from "../../store/ecom-store";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { numberFormat } from "../../utils/number";
import { applyCoupon, getMyCoupons } from "../../api/coupon";
import { getProfile } from "../../api/auth";


const SummaryCard = () => {
  const token = useEcomStore((state) => state.token);
  const appliedCoupon = useEcomStore((state) => state.appliedCoupon);
  const setAppliedCoupon = useEcomStore((state) => state.setAppliedCoupon);
  const clearAppliedCoupon = useEcomStore((state) => state.clearAppliedCoupon);
  const [products, setProducts] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);

  const [address, setAddress] = useState("");
  const [addressSaved, setAddressSaved] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [claimedCoupons, setClaimedCoupons] = useState([]);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      loadCheckoutData();
    }
  }, [token]);

  const loadCheckoutData = async () => {
    try {
      const [cartRes, profileRes, myCouponRes] = await Promise.all([
        listUserCart(token),
        getProfile(token),
        getMyCoupons(token),
      ]);

      setProducts(cartRes.data.products || []);
      setCartTotal(cartRes.data.cartTotal || 0);

      const profileAddress = profileRes.data.user?.address || "";
      setAddress(profileAddress);
      setAddressSaved(Boolean(profileAddress));

      const availableCoupons = myCouponRes.data.filter((item) => !item.usedAt);
      setClaimedCoupons(availableCoupons);
    } catch (err) {
      console.log(err);
    }
  };

  const hdlSaveAddress = () => {
    if (!address) {
      return toast.warning("Please fill address");
    }
    saveAddress(token, address)
      .then((res) => {
        console.log(res);
        toast.success(res.data.message);
        setAddressSaved(true);
      })
      .catch((err) => {
        console.log(err);
      });
  };
  const hdlGoToPayment = () => {
    if (!addressSaved) {
      return toast.warning("Please save address before go to payment");
    }
    navigate("/user/payment");
  };

  return (
    <div className="mx-auto">
      <div className="flex flex-wrap gap-4">
        {/* Left */}
        <div className="w-2/4">
          <div
            className="bg-gray-100 p-4 rounded-md 
          border shadow-md space-y-4"
          >
            <h1 className="font-bold text-lg">ที่อยู่ในการจัดส่ง</h1>
            <textarea
              required
              onChange={(e) => {
                setAddress(e.target.value);
                setAddressSaved(false);
              }}
              value={address}
              placeholder="กรุณากรอกที่อยู่"
              className="w-full px-2 rounded-md"
            />
            <button
              onClick={hdlSaveAddress}
              className="bg-blue-500 text-white
            px-4 py-2 rounded-md shadow-md hover:bg-blue-700
            hover:scale-105 hover:translate-y-1 hover:duration-200"
            >
              Save Address
            </button>
          </div>
        </div>

        {/* Right */}
        <div className="w-2/4">
          <div
            className="bg-gray-100 p-4 rounded-md 
          border shadow-md space-y-4"
          >
            <h1 className="text-lg font-bold">คำสั่งซื้อของคุณ</h1>

            {/* Item List */}

            {products?.map((item, index) => (
              <div key={index}>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="font-bold">{item.product.title}</p>
                    <p className="text-sm">
                      จำนวน : {item.count} x {numberFormat(item.product.price) }
                    </p>
                  </div>

                  <div>
                    <p className="text-red-500 font-bold">
                      { numberFormat(item.count * item.product.price)     }
                    </p>
                  </div>
                </div>
              </div>
            ))}

            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-semibold">คูปองส่วนลด</p>
                <button
                  type="button"
                  onClick={() => {
                    clearAppliedCoupon();
                    setCouponCode("");
                  }}
                  className="text-sm text-slate-500 underline"
                >
                  ล้างคูปอง
                </button>
              </div>

              <select
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2"
              >
                <option value="">เลือกคูปองที่รับไว้แล้ว</option>
                {claimedCoupons.map((item) => (
                  <option key={item.id} value={item.coupon.code}>
                    {item.coupon.code} - {item.coupon.name}
                  </option>
                ))}
              </select>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="หรือกรอกรหัสคูปอง"
                  className="w-full rounded-md border border-slate-300 px-3 py-2"
                />
                <button
                  type="button"
                  disabled={!couponCode || applyingCoupon}
                  onClick={async () => {
                    try {
                      setApplyingCoupon(true);
                      const res = await applyCoupon(token, couponCode);
                      setAppliedCoupon(res.data);
                      toast.success(res.data.message);
                    } catch (err) {
                      console.log(err);
                      toast.error(err.response?.data?.message || "ใช้คูปองไม่สำเร็จ");
                    } finally {
                      setApplyingCoupon(false);
                    }
                  }}
                  className="rounded-md bg-slate-900 px-4 py-2 text-white disabled:cursor-not-allowed disabled:bg-slate-400"
                >
                  ใช้คูปอง
                </button>
              </div>

              {appliedCoupon?.coupon && (
                <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                  ใช้คูปอง {appliedCoupon.coupon.code} ลด {numberFormat(appliedCoupon.discount)} บาท
                </div>
              )}
            </div>

            <div>
              <div className="flex justify-between">
                <p>ค่าจัดส่ง:</p>
                <p>0.00</p>
              </div>
              <div className="flex justify-between">
                <p>ส่วนลด:</p>
                <p>{numberFormat(appliedCoupon?.discount || 0)}</p>
              </div>
            </div>

            <hr />
            <div>
              <div className="flex justify-between">
                <p className="font-bold">ยอดรวมสุทธิ:</p>
                <p className="text-red-500 font-bold text-lg">{numberFormat(appliedCoupon?.finalTotal || cartTotal) }</p>
              </div>
            </div>

            <hr />
            <div>
              <button
                onClick={hdlGoToPayment}
                // disabled={!addressSaved}
                className="bg-green-400 w-full p-2 rounded-md
              shadow-md text-white hover:bg-green-600"
              >
                ดำเนินการชำระเงิน
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SummaryCard;
