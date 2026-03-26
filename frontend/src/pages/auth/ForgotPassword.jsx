import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { forgotPassword } from '../../api/auth'

const ForgotPassword = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [tokenPreview, setTokenPreview] = useState('')
  const [loading, setLoading] = useState(false)

  // Request reset token; in demo flow we can navigate using returned token directly.
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await forgotPassword(email)
      setTokenPreview(res.data.resetToken || '')
      toast.success(res.data.message)
      if (res.data.resetToken) {
        navigate(`/reset-password?token=${res.data.resetToken}`)
      }
    } catch (err) {
      console.log(err)
      toast.error(err.response?.data?.message || 'ไม่สามารถสร้างลิงก์รีเซ็ตรหัสได้')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md items-center px-4">
      <div className="w-full rounded-3xl bg-white p-8 shadow-xl">
        <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Member</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">ลืมรหัสผ่าน</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          ระบบนี้เป็นโหมดจำลอง จึงจะแสดง token สำหรับรีเซ็ตรหัสผ่านแทนการส่งอีเมลจริง
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-slate-900 py-3 font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {loading ? 'กำลังสร้าง token...' : 'รีเซ็ตรหัสผ่าน'}
          </button>
        </form>

        {tokenPreview && (
          // Demo mode: show token to user instead of sending real email.
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-semibold">Reset token (demo)</p>
            <p className="mt-2 break-all font-mono">{tokenPreview}</p>
          </div>
        )}

        <div className="mt-6 text-sm text-slate-600">
          <Link to="/login" className="font-medium text-blue-600 underline">
            กลับไปหน้าเข้าสู่ระบบ
          </Link>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
