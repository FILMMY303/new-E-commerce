import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import useEcomStore from '../../store/ecom-store'
import { getProfile, updateProfile } from '../../api/auth'

const initialState = {
  email: '',
  name: '',
  picture: '',
  address: '',
  role: '',
}

const Profile = () => {
  const token = useEcomStore((state) => state.token)
  const [form, setForm] = useState(initialState)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Pull fresh profile data for current authenticated user.
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await getProfile(token)
        setForm({
          email: res.data.user.email || '',
          name: res.data.user.name || '',
          picture: res.data.user.picture || '',
          address: res.data.user.address || '',
          role: res.data.user.role || '',
        })
      } catch (err) {
        console.log(err)
        toast.error('โหลดข้อมูลโปรไฟล์ไม่สำเร็จ')
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [token])

  const handleChange = (e) => {
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      // Only editable fields are sent to update endpoint.
      const payload = {
        name: form.name,
        picture: form.picture,
        address: form.address,
      }
      const res = await updateProfile(token, payload)
      setForm((current) => ({
        ...current,
        name: res.data.user.name || '',
        picture: res.data.user.picture || '',
        address: res.data.user.address || '',
      }))
      toast.success('อัปเดตข้อมูลส่วนตัวแล้ว')
    } catch (err) {
      console.log(err)
      toast.error(err.response?.data?.message || 'ไม่สามารถอัปเดตโปรไฟล์ได้')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="py-10">Loading profile...</div>
  }

  return (
    <div className="mx-auto max-w-4xl py-8">
      <div className="grid gap-6 rounded-3xl bg-white p-6 shadow-lg md:grid-cols-[280px_1fr]">
        <div className="rounded-3xl bg-slate-950 p-6 text-white">
          <div className="overflow-hidden rounded-3xl bg-white/10">
          </div>
          <div className="mt-4 space-y-2">
            <p className="text-sm uppercase tracking-[0.2em] text-white/60">Profile</p>
            <p className="text-2xl font-bold">{form.name || 'Member User'}</p>
            <p className="text-sm text-white/80">{form.email}</p>
            <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-sm">{form.role}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
            <input value={form.email} disabled className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3" />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">ชื่อที่แสดง</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
              placeholder="กรอกชื่อผู้ใช้"
            />
          </div>


          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">ที่อยู่</label>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              rows={5}
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
              placeholder="กรอกที่อยู่สำหรับจัดส่ง"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-slate-900 px-5 py-3 font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {saving ? 'กำลังบันทึก...' : 'บันทึกข้อมูลส่วนตัว'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Profile
