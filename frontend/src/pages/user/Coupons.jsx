import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import useEcomStore from '../../store/ecom-store'
import { claimCoupon, getAvailableCoupons, getMyCoupons } from '../../api/coupon'
import { numberFormat } from '../../utils/number'
import { dateFormat } from '../../utils/dateformat'

const Coupons = () => {
  const token = useEcomStore((state) => state.token)
  const [availableCoupons, setAvailableCoupons] = useState([])
  const [myCoupons, setMyCoupons] = useState([])
  const [loading, setLoading] = useState(true)

  // Fetch both available coupons and claimed coupons in parallel.
  const loadCoupons = async () => {
    setLoading(true)
    try {
      const [availableRes, myRes] = await Promise.all([
        getAvailableCoupons(token),
        getMyCoupons(token),
      ])
      setAvailableCoupons(availableRes.data)
      setMyCoupons(myRes.data)
    } catch (err) {
      console.log(err)
      toast.error('โหลดข้อมูลคูปองไม่สำเร็จ')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCoupons()
  }, [token])

  // Claim selected coupon then refresh state to reflect latest ownership.
  const handleClaim = async (couponId) => {
    try {
      const res = await claimCoupon(token, { couponId })
      toast.success(res.data.message)
      loadCoupons()
    } catch (err) {
      console.log(err)
      toast.error(err.response?.data?.message || 'กดรับคูปองไม่สำเร็จ')
    }
  }

  if (loading) {
    return <div className="py-10">Loading coupons...</div>
  }

  return (
    <div className="mx-auto max-w-6xl py-8 space-y-8">
      <div className="rounded-3xl bg-slate-900 p-6 text-white">
        <p className="text-sm uppercase tracking-[0.2em] text-white/60">Coupon Center</p>
        <h1 className="mt-2 text-3xl font-bold">คูปองส่วนลดของคุณ</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80">
          เลือกกดรับคูปองจากร้าน แล้วนำโค้ดไปใช้งานในหน้าสรุปคำสั่งซื้อก่อนชำระเงิน
        </p>
        <Link to="/checkout" className="mt-4 inline-flex rounded-xl bg-white px-4 py-2 font-medium text-slate-900">
          ไปใช้งานคูปองที่หน้า Checkout
        </Link>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">คูปองที่เปิดให้รับ</h2>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">{availableCoupons.length} รายการ</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {availableCoupons.map((coupon) => (
            <div key={coupon.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{coupon.code}</p>
                  <h3 className="mt-2 text-xl font-bold text-slate-900">{coupon.name}</h3>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
                  {coupon.discountType === 'FIXED' ? `${numberFormat(coupon.discountValue)} บาท` : `${coupon.discountValue}%`}
                </span>
              </div>
              <p className="mt-3 min-h-12 text-sm leading-6 text-slate-600">{coupon.description || 'คูปองส่วนลดสำหรับคำสั่งซื้อในร้าน'}</p>
              <div className="mt-4 space-y-2 text-sm text-slate-500">
                <p>ยอดขั้นต่ำ: {numberFormat(coupon.minSpend || 0)} บาท</p>
                <p>วันหมดอายุ: {coupon.expiresAt ? dateFormat(coupon.expiresAt) : 'ไม่กำหนด'}</p>
                <p>สถานะ: {coupon.claimed ? (coupon.used ? 'ใช้งานแล้ว' : 'รับแล้ว') : 'ยังไม่ได้รับ'}</p>
              </div>
              <button
                type="button"
                disabled={coupon.claimed}
                onClick={() => handleClaim(coupon.id)}
                className="mt-4 w-full rounded-xl bg-slate-900 py-3 font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {coupon.claimed ? 'รับคูปองแล้ว' : 'กดรับคูปอง'}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">คูปองที่คุณถืออยู่</h2>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">{myCoupons.length} รายการ</span>
        </div>
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-sm text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">ชื่อคูปอง</th>
                <th className="px-4 py-3">รับเมื่อ</th>
                <th className="px-4 py-3">สถานะ</th>
              </tr>
            </thead>
            <tbody>
              {myCoupons.map((item) => (
                <tr key={item.id} className="border-t border-slate-100 text-sm text-slate-700">
                  <td className="px-4 py-3 font-semibold">{item.coupon.code}</td>
                  <td className="px-4 py-3">{item.coupon.name}</td>
                  <td className="px-4 py-3">{dateFormat(item.claimedAt)}</td>
                  <td className="px-4 py-3">
                    {item.usedAt ? (
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">ใช้งานแล้ว</span>
                    ) : (
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">พร้อมใช้งาน</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default Coupons
