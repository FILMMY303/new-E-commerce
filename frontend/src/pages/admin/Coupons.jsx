import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import useEcomStore from '../../store/ecom-store'
import { createCoupon, getCouponsForStaff, updateCoupon } from '../../api/coupon'
import { dateFormat } from '../../utils/dateformat'

const initialForm = {
  code: '',
  name: '',
  description: '',
  discountType: 'PERCENT',
  discountValue: 10,
  maxDiscount: '',
  minSpend: 0,
  usageLimit: '',
  enabled: true,
  expiresAt: '',
}

const CouponsAdmin = () => {
  const token = useEcomStore((state) => state.token)
  const [form, setForm] = useState(initialForm)
  const [coupons, setCoupons] = useState([])
  const [editingCouponId, setEditingCouponId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Load all coupons that staff can manage.
  const loadCoupons = async () => {
    setLoading(true)
    try {
      const res = await getCouponsForStaff(token)
      setCoupons(res.data)
    } catch (err) {
      console.log(err)
      toast.error('โหลดคูปองไม่สำเร็จ')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCoupons()
  }, [token])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  // Normalize numeric/optional fields before sending to backend.
  const buildPayload = () => ({
    code: form.code,
    name: form.name,
    description: form.description,
    discountType: form.discountType,
    discountValue: Number(form.discountValue),
    maxDiscount: form.maxDiscount === '' ? null : Number(form.maxDiscount),
    minSpend: Number(form.minSpend || 0),
    usageLimit: form.usageLimit === '' ? null : Number(form.usageLimit),
    enabled: Boolean(form.enabled),
    expiresAt: form.expiresAt || null,
  })

  const resetForm = () => {
    setForm(initialForm)
    setEditingCouponId(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = buildPayload()
      if (editingCouponId) {
        const res = await updateCoupon(token, editingCouponId, payload)
        toast.success(res.data.message)
      } else {
        const res = await createCoupon(token, payload)
        toast.success(res.data.message)
      }
      resetForm()
      loadCoupons()
    } catch (err) {
      console.log(err)
      toast.error(err.response?.data?.message || 'บันทึกคูปองไม่สำเร็จ')
    } finally {
      setSaving(false)
    }
  }

  // Load selected coupon into form for edit mode.
  const handleEdit = (coupon) => {
    setEditingCouponId(coupon.id)
    setForm({
      code: coupon.code,
      name: coupon.name,
      description: coupon.description || '',
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      maxDiscount: coupon.maxDiscount ?? '',
      minSpend: coupon.minSpend ?? 0,
      usageLimit: coupon.usageLimit ?? '',
      enabled: coupon.enabled,
      expiresAt: coupon.expiresAt ? coupon.expiresAt.slice(0, 16) : '',
    })
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white p-6 shadow-md">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Coupons</p>
            <h1 className="text-2xl font-bold text-slate-900">จัดการคูปองส่วนลด</h1>
          </div>
          {editingCouponId && (
            <button type="button" onClick={resetForm} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
              ยกเลิกการแก้ไข
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <input name="code" value={form.code} onChange={handleChange} placeholder="Code" className="rounded-xl border border-slate-300 px-4 py-3" required />
          <input name="name" value={form.name} onChange={handleChange} placeholder="ชื่อคูปอง" className="rounded-xl border border-slate-300 px-4 py-3" required />
          <select name="discountType" value={form.discountType} onChange={handleChange} className="rounded-xl border border-slate-300 px-4 py-3">
            <option value="PERCENT">Percent</option>
            <option value="FIXED">Fixed</option>
          </select>
          <input name="discountValue" type="number" min={1} value={form.discountValue} onChange={handleChange} placeholder="ส่วนลด" className="rounded-xl border border-slate-300 px-4 py-3" required />
          <input name="maxDiscount" type="number" min={0} value={form.maxDiscount} onChange={handleChange} placeholder="ส่วนลดสูงสุด" className="rounded-xl border border-slate-300 px-4 py-3" />
          <input name="minSpend" type="number" min={0} value={form.minSpend} onChange={handleChange} placeholder="ยอดขั้นต่ำ" className="rounded-xl border border-slate-300 px-4 py-3" />
          <input name="usageLimit" type="number" min={1} value={form.usageLimit} onChange={handleChange} placeholder="จำนวนครั้งที่ใช้ได้" className="rounded-xl border border-slate-300 px-4 py-3" />
          <input name="expiresAt" type="datetime-local" value={form.expiresAt} onChange={handleChange} className="rounded-xl border border-slate-300 px-4 py-3" />
          <label className="flex items-center gap-3 rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-700">
            <input name="enabled" type="checkbox" checked={form.enabled} onChange={handleChange} />
            เปิดใช้งานคูปอง
          </label>
          <textarea name="description" value={form.description} onChange={handleChange} rows={4} placeholder="รายละเอียดคูปอง" className="rounded-xl border border-slate-300 px-4 py-3 md:col-span-2 xl:col-span-3" />
          <button type="submit" disabled={saving} className="rounded-xl bg-slate-900 px-5 py-3 font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-400 md:col-span-2 xl:col-span-3">
            {saving ? 'กำลังบันทึก...' : editingCouponId ? 'อัปเดตคูปอง' : 'สร้างคูปองใหม่'}
          </button>
        </form>
      </div>

      <div className="overflow-hidden rounded-3xl bg-white shadow-md">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-xl font-bold text-slate-900">รายการคูปองทั้งหมด</h2>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">{coupons.length} รายการ</span>
        </div>

        {loading ? (
          <div className="p-6">Loading coupons...</div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-sm text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">ชื่อ</th>
                <th className="px-4 py-3">ส่วนลด</th>
                <th className="px-4 py-3">ใช้งานแล้ว</th>
                <th className="px-4 py-3">หมดอายุ</th>
                <th className="px-4 py-3">สถานะ</th>
                <th className="px-4 py-3">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="border-t border-slate-100 text-sm text-slate-700">
                  <td className="px-4 py-3 font-semibold">{coupon.code}</td>
                  <td className="px-4 py-3">{coupon.name}</td>
                  <td className="px-4 py-3">
                    {coupon.discountType === 'FIXED' ? `${coupon.discountValue} บาท` : `${coupon.discountValue}%`}
                  </td>
                  <td className="px-4 py-3">{coupon.usedCount} / {coupon.usageLimit || '∞'}</td>
                  <td className="px-4 py-3">{coupon.expiresAt ? dateFormat(coupon.expiresAt) : 'ไม่กำหนด'}</td>
                  <td className="px-4 py-3">{coupon.enabled ? 'Active' : 'Inactive'}</td>
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => handleEdit(coupon)} className="rounded-lg bg-amber-100 px-3 py-2 font-medium text-amber-800">
                      แก้ไข
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default CouponsAdmin
