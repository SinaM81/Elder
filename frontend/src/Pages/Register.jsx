// src/pages/Register.jsx

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import authService from '../Services/authservice'

export default function Register() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    phone: '',
    display_name: '',
    password: '',
    password_confirm: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }
  const handleSubmit = async e => {
    e.preventDefault()
    setError('')

    // اعتبارسنجی
    if (
      !formData.phone ||
      !formData.display_name ||
      !formData.password ||
      !formData.password_confirm
    ) {
      setError('لطفاً تمام فیلدها را پر کنید.')
      return
    }

    if (formData.password !== formData.password_confirm) {
      setError('رمز عبور و تکرار آن یکسان نیستند.')
      return
    }

    if (formData.password.length < 8) {
      setError('رمز عبور باید حداقل ۸ کاراکتر باشد.')
      return
    }

    // اعتبارسنجی شماره موبایل
    const phoneRegex = /^09\d{9}$/
    if (!phoneRegex.test(formData.phone)) {
      setError('شماره موبایل باید با 09 شروع شود و ۱۱ رقم باشد.')
      return
    }

    setLoading(true)
    try {
      await authService.register(formData)
      navigate('/login', { state: { message: 'ثبت‌نام با موفقیت انجام شد. لطفاً وارد شوید.' } })
    } catch (err) {
      console.error('Registration error:', err.response?.data)
      if (err.response?.data) {
        const data = err.response.data
        if (typeof data === 'object') {
          // نمایش خطاهای فیلدی
          const messages = Object.entries(data)
            .map(([key, value]) => {
              const fieldName =
                key === 'phone'
                  ? 'شماره موبایل'
                  : key === 'display_name'
                    ? 'نام نمایشی'
                    : key === 'password'
                      ? 'رمز عبور'
                      : key === 'password_confirm'
                        ? 'تکرار رمز عبور'
                        : key
              const errorMsg = Array.isArray(value) ? value.join(', ') : value
              return `${fieldName}: ${errorMsg}`
            })
            .join('\n')
          setError(messages || 'خطا در ثبت‌نام.')
        } else {
          setError(data)
        }
      } else {
        setError('خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" dir="rtl">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center text-[var(--color-primary)] mb-2">ثبت‌نام</h1>
        <p className="text-center text-[var(--color-text-light)] mb-8 text-lg">
          برای استفاده از امکانات سایت، ثبت‌نام کنید.
        </p>

        {error && (
          <div className="bg-red-50 border-2 border-red-300 text-red-700 px-4 py-3 rounded-xl mb-6 text-base whitespace-pre-line">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-lg font-bold text-[var(--color-text)] mb-1">
              نام نمایشی
            </label>
            <input
              type="text"
              name="display_name"
              value={formData.display_name}
              onChange={handleChange}
              placeholder="مثلاً: علی محمدی"
              className="w-full px-4 py-3 border-2 border-[var(--color-border)] rounded-xl text-lg focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-lg font-bold text-[var(--color-text)] mb-1">
              شماره موبایل
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="09123456789"
              maxLength={11}
              className="w-full px-4 py-3 border-2 border-[var(--color-border)] rounded-xl text-lg focus:border-[var(--color-primary)] focus:outline-none text-left"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-lg font-bold text-[var(--color-text)] mb-1">
              رمز عبور
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="حداقل ۸ کاراکتر"
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              className="w-full px-4 py-3 border-2 border-[var(--color-border)] rounded-xl text-lg focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-lg font-bold text-[var(--color-text)] mb-1">
              تکرار رمز عبور
            </label>
            <input
              type="password"
              name="password_confirm"
              value={formData.password_confirm}
              onChange={handleChange}
              placeholder="رمز عبور را دوباره وارد کنید"
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              className="w-full px-4 py-3 border-2 border-[var(--color-border)] rounded-xl text-lg focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[var(--color-primary)] text-white text-xl font-bold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? 'در حال ثبت‌نام...' : 'ثبت‌نام'}
          </button>
        </form>

        <p className="text-center mt-6 text-lg text-[var(--color-text-light)]">
          قبلاً ثبت‌نام کرده‌اید؟{' '}
          <Link to="/login" className="text-[var(--color-primary)] font-bold hover:underline">
            ورود
          </Link>
        </p>
      </div>
    </div>
  )
}
