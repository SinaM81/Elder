import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import authService from '../Services/authservice'

export default function Login() {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const successMessage = location.state?.message

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await authService.login(phone, password)
      navigate('/')
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.response?.data?.non_field_errors?.[0] ||
          'شماره تماس یا رمز عبور اشتباه است'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16" dir="rtl">
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-[var(--color-text)] text-center mb-8">
          🔐 ورود به حساب
        </h2>
        {successMessage && (
          <div className="bg-green-50 border-2 border-green-300 text-green-700 px-4 py-3 rounded-xl mb-6 text-base">
            {successMessage}
          </div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-lg font-bold text-[var(--color-text)] mb-2">
              شماره تماس
            </label>
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="09123456789"
              className="w-full px-4 py-3 border-2 border-[var(--color-border)] rounded-xl text-lg focus:border-[var(--color-primary)] focus:outline-none"
              required
            />
          </div>

          <div className="mb-8">
            <label className="block text-lg font-bold text-[var(--color-text)] mb-2">
              رمز عبور
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 pl-14 border-2 border-[var(--color-border)] rounded-xl text-lg focus:border-[var(--color-primary)] focus:outline-none"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(value => !value)}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 text-[var(--color-text-light)] hover:text-[var(--color-primary)]"
                aria-label={showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'}
                title={showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'}
              >
                {showPassword ? <EyeOff size={24} /> : <Eye size={24} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full text-xl py-4 disabled:opacity-50"
          >
            {loading ? '⏳ صبر کنید...' : 'ورود'}
          </button>
          <p className="text-center mt-6 text-lg text-[var(--color-text-light)]">
            حساب کاربری ندارید؟{' '}
            <Link to="/register" className="text-[var(--color-primary)] font-bold hover:underline">
              ثبت‌نام
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
