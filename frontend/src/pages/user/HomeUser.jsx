import { Link } from 'react-router-dom'
import useEcomStore from '../../store/ecom-store'

const HomeUser = () => {
  const user = useEcomStore((state) => state.user)

  return (
    <div className="mx-auto max-w-5xl py-8 space-y-6">
      <div className="rounded-3xl bg-slate-900 p-8 text-white shadow-lg">
        <p className="text-sm uppercase tracking-[0.2em] text-white/60">Member Area</p>
        <h1 className="mt-2 text-3xl font-bold">ยินดีต้อนรับ {user?.email}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">
          จัดการข้อมูลส่วนตัว ดูคูปองที่รับไว้ ติดตามประวัติคำสั่งซื้อ และตรวจสอบสถานะการชำระเงินได้จากหน้านี้
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Quick links to all major member features. */}
        <Link to="/user/profile" className="rounded-3xl bg-white p-6 shadow-md">
          <h2 className="text-xl font-bold text-slate-900">ข้อมูลส่วนตัว</h2>
          <p className="mt-2 text-sm text-slate-600">แก้ไขชื่อ รูปโปรไฟล์ และที่อยู่จัดส่ง</p>
        </Link>

        <Link to="/user/coupons" className="rounded-3xl bg-white p-6 shadow-md">
          <h2 className="text-xl font-bold text-slate-900">คูปองส่วนลด</h2>
          <p className="mt-2 text-sm text-slate-600">ดูคูปองที่ร้านเปิดให้รับและคูปองที่คุณถืออยู่</p>
        </Link>

        <Link to="/user/history" className="rounded-3xl bg-white p-6 shadow-md">
          <h2 className="text-xl font-bold text-slate-900">ประวัติคำสั่งซื้อ</h2>
          <p className="mt-2 text-sm text-slate-600">ตรวจสอบสถานะคำสั่งซื้อและสถานะชำระเงินย้อนหลัง</p>
        </Link>

        <Link to="/user/products" className="rounded-3xl bg-white p-6 shadow-md">
          <h2 className="text-xl font-bold text-slate-900">สินค้าของฉัน</h2>
          <p className="mt-2 text-sm text-slate-600">เพิ่มสินค้าและติดตามรายการสินค้าที่คุณเป็นเจ้าของ</p>
        </Link>
      </div>
    </div>
  )
}

export default HomeUser