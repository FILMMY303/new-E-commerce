import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { resetPassword } from '../../api/auth'

const ResetPassword = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  // Prefill token from URL to reduce copy/paste steps.
  const presetToken = useMemo(() => searchParams.get('token') || '', [searchParams])
  const [token, setToken] = useState(presetToken)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  // Validate confirm password on client before sending API request.
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (newPassword !== confirmPassword) {
      toast.error('รหัสผ่านใหม่ไม่ตรงกัน')
      return
    }

    setLoading(true)
    try {
      const res = await resetPassword(token, newPassword)
      toast.success(res.data.message)
      navigate('/login')
    } catch (err) {
      console.log(err)
      toast.error(err.response?.data?.message || 'รีเซ็ตรหัสผ่านไม่สำเร็จ')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md items-center px-4">
      <div className="w-full rounded-3xl bg-white p-8 shadow-xl">
        <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Member</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">ตั้งรหัสผ่านใหม่</h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Reset token</label>
            <textarea
              value={token}
              onChange={(e) => setToken(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
              placeholder="วาง token ที่ได้จากหน้า forgot password"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">รหัสผ่านใหม่</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
              minLength={8}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">ยืนยันรหัสผ่านใหม่</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
              minLength={8}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-slate-900 py-3 font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {loading ? 'กำลังบันทึก...' : 'รีเซ็ตรหัสผ่าน'}
          </button>
        </form>

        <div className="mt-6 text-sm text-slate-600">
          <Link to="/login" className="font-medium text-blue-600 underline">
            กลับไปหน้าเข้าสู่ระบบ
          </Link>
        </div>
      </div>
    </div>
  )
}

export default ResetPassword
