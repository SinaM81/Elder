import { useState, useEffect } from 'react'
import authService from '../Services/authservice'

const EMPTY_HEALTH_DATA = {
  id: null,
  age: '',
  gender: '',
  education: '',
  living_status: '',
  blood_type: '',
  allergies: '',
  chronic_diseases: '',
  special_conditions: '',
  has_alzheimer: false,
  has_mobility_issues: false,
  has_vision_issues: false,
  has_hearing_issues: false,
  has_diabetes: false,
  has_heart_disease: false,
  other_conditions: '',
  preferred_font_size: 'large',
}

const EMPTY_EMERGENCY_DATA = {
  id: null,
  name: '',
  relation: '',
  relation_display: '',
  phone: '',
}

const EDUCATION_LABELS = {
  none: 'بی‌سواد',
  elementary: 'ابتدایی',
  middle: 'راهنمایی',
  high: 'دبیرستان',
  diploma: 'دیپلم',
  bachelor: 'لیسانس',
  master: 'فوق لیسانس',
  phd: 'دکتری',
}

const LIVING_LABELS = {
  alone: 'تنها',
  spouse: 'با همسر',
  children: 'با فرزندان',
  nursing: 'سرای سالمندان',
}

const HEALTH_CONDITION_OPTIONS = [
  ['has_alzheimer', 'آلزایمر'],
  ['has_mobility_issues', 'محدودیت حرکتی'],
  ['has_vision_issues', 'مشکل بینایی'],
  ['has_hearing_issues', 'مشکل شنوایی'],
  ['has_diabetes', 'دیابت'],
  ['has_heart_disease', 'بیماری قلبی'],
]

export default function Profile() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // وضعیت‌های اطلاعات سلامت
  const [healthData, setHealthData] = useState(EMPTY_HEALTH_DATA)

  const [isEditingHealth, setIsEditingHealth] = useState(false)

  // وضعیت‌های مخاطب اضطراری
  const [emergencyData, setEmergencyData] = useState(EMPTY_EMERGENCY_DATA)
  const [isEditingEmergency, setIsEditingEmergency] = useState(false)

  // لود اولیه اطلاعات از بک‌اند
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true)
        const response = await authService.getProfileDetails()

        if (response.health_profile) {
          setHealthData({
            ...EMPTY_HEALTH_DATA,
            ...response.health_profile,
          })
        } else {
          setIsEditingHealth(true) // اگر نداشت، فرم از اول باز باشد
        }

        if (response.emergency_contact) {
          setEmergencyData({
            ...EMPTY_EMERGENCY_DATA,
            ...response.emergency_contact,
          })
        } else {
          setIsEditingEmergency(true) // اگر نداشت، فرم باز باشد
        }
      } catch (err) {
        console.error('Error fetching profile details:', err)
        setError('خطا در دریافت اطلاعات پروفایل. لطفا دوباره تلاش کنید.')
      } finally {
        setLoading(false)
      }
    }

    fetchProfileData()
  }, [])

  // ثبت اطلاعات سلامت
  const handleHealthSubmit = async e => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')
    try {
      const savedHealthProfile = await authService.saveHealthProfile(healthData)
      setHealthData({
        ...EMPTY_HEALTH_DATA,
        ...savedHealthProfile,
      })
      setSuccessMsg('اطلاعات سلامت با موفقیت ذخیره شد.')
      setIsEditingHealth(false)
    } catch (err) {
      console.error('Health profile save error:', err.response?.status, err.response?.data || err)
      setError(
        err.response?.data
          ? JSON.stringify(err.response.data)
          : 'خطا در ذخیره اطلاعات سلامت.'
      )
    }
  }

  // ثبت مخاطب اضطراری
  const handleEmergencySubmit = async e => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')

    // ولیدیشن ساده شماره موبایل
    if (!/^09\d{9}$/.test(emergencyData.phone)) {
      setError('شماره تماس اضطراری وارد شده معتبر نیست (باید با ۰۹ شروع شده و ۱۱ رقم باشد).')
      return
    }
    const payload = {
      name: emergencyData.name,
      phone: emergencyData.phone,
      relation: emergencyData.relation,
    }

    try {
      const savedEmergencyContact = await authService.saveEmergencyContact(
        payload,
        emergencyData.id
      )
      setEmergencyData({
        ...EMPTY_EMERGENCY_DATA,
        ...savedEmergencyContact,
      })
      setSuccessMsg('اطلاعات مخاطب اضطراری با موفقیت ذخیره شد.')
      setIsEditingEmergency(false)
    } catch (err) {
      console.error(
        'Emergency contact save error:',
        err.response?.status,
        err.response?.data || err
      )

      setError(
        err.response?.data ? JSON.stringify(err.response.data) : 'خطا در ذخیره مخاطب اضطراری.'
      )
    }
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-primary)] mx-auto"></div>
        <p className="mt-4 text-[var(--color-text-light)]">در حال بارگذاری اطلاعات پروفایل...</p>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8" dir="rtl">
      <h1 className="text-2xl font-black text-[var(--color-text)] mb-6">پروفایل من</h1>

      {/* نمایش خطاها یا پیام‌های موفقیت عمومی */}
      {error && (
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl p-4 mb-4 text-sm font-medium">
          ⚠️ {error}
        </div>
      )}
      {successMsg && (
        <div className="bg-green-50 text-green-700 border border-green-200 rounded-xl p-4 mb-4 text-sm font-medium">
          ✅ {successMsg}
        </div>
      )}

      <div className="space-y-6">
        {/* بخش اطلاعات سلامت */}
        <section className="rounded-xl border border-[var(--color-border)] bg-white p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-[var(--color-text)] flex items-center gap-2">
              <span>🩺</span> اطلاعات سلامت
            </h2>
            {!isEditingHealth && (
              <button
                onClick={() => setIsEditingHealth(true)}
                className="text-sm font-semibold text-[var(--color-primary)] hover:underline"
              >
                ویرایش اطلاعات
              </button>
            )}
          </div>

          {isEditingHealth ? (
            <form onSubmit={handleHealthSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-gray-700">سن</label>

                  <input
                    type="number"
                    required
                    min="1"
                    max="120"
                    value={healthData.age}
                    onChange={e =>
                      setHealthData({
                        ...healthData,
                        age: e.target.value,
                      })
                    }
                    placeholder="مثلاً 65"
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-gray-700">جنسیت</label>

                  <select
                    required
                    value={healthData.gender}
                    onChange={e =>
                      setHealthData({
                        ...healthData,
                        gender: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">انتخاب کنید</option>

                    <option value="M">مرد</option>
                    <option value="F">زن</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-bold text-[var(--color-text)] mb-2">
                    تحصیلات
                  </label>
                  <select
                    value={healthData.education}
                    onChange={e => setHealthData({ ...healthData, education: e.target.value })}
                    className="w-full border border-[var(--color-border)] rounded-xl p-3 bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-[var(--color-primary-light)] transition-all"
                  >
                    <option value="">ثبت نشده</option>
                    {Object.entries(EDUCATION_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-[var(--color-text)] mb-2">
                    وضعیت زندگی
                  </label>
                  <select
                    value={healthData.living_status}
                    onChange={e =>
                      setHealthData({ ...healthData, living_status: e.target.value })
                    }
                    className="w-full border border-[var(--color-border)] rounded-xl p-3 bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-[var(--color-primary-light)] transition-all"
                  >
                    <option value="">ثبت نشده</option>
                    {Object.entries(LIVING_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-[var(--color-text)] mb-2">
                    اندازه نوشته
                  </label>
                  <select
                    value={healthData.preferred_font_size}
                    onChange={e =>
                      setHealthData({
                        ...healthData,
                        preferred_font_size: e.target.value,
                      })
                    }
                    className="w-full border border-[var(--color-border)] rounded-xl p-3 bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-[var(--color-primary-light)] transition-all"
                  >
                    <option value="normal">عادی</option>
                    <option value="large">بزرگ</option>
                    <option value="xlarge">خیلی بزرگ</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-[var(--color-text)] mb-2">
                  گروه خونی
                </label>
                <select
                  value={healthData.blood_type}
                  onChange={e => setHealthData({ ...healthData, blood_type: e.target.value })}
                  className="w-full border border-[var(--color-border)] rounded-xl p-3 bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-[var(--color-primary-light)] transition-all"
                >
                  <option value="">انتخاب کنید</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-[var(--color-text)] mb-2">
                  حساسیت‌های دارویی یا غذایی
                </label>
                <input
                  type="text"
                  placeholder="مثال: حساسیت به پنی‌سیلین، باقلا"
                  value={healthData.allergies}
                  onChange={e => setHealthData({ ...healthData, allergies: e.target.value })}
                  className="w-full border border-[var(--color-border)] rounded-xl p-3 bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-[var(--color-primary-light)] transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[var(--color-text)] mb-2">
                  بیماری‌های خاص یا زمینه‌ای
                </label>
                <input
                  type="text"
                  placeholder="مثال: دیابت، فشار خون بالا"
                  value={healthData.chronic_diseases}
                  onChange={e => setHealthData({ ...healthData, chronic_diseases: e.target.value })}
                  className="w-full border border-[var(--color-border)] rounded-xl p-3 bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-[var(--color-primary-light)] transition-all"
                />
              </div>

              <fieldset>
                <legend className="block text-sm font-bold text-[var(--color-text)] mb-3">
                  وضعیت‌های شناخته‌شده سلامت
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {HEALTH_CONDITION_OPTIONS.map(([field, label]) => (
                    <label
                      key={field}
                      className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(healthData[field])}
                        onChange={e =>
                          setHealthData({
                            ...healthData,
                            [field]: e.target.checked,
                          })
                        }
                        className="h-5 w-5 rounded border-gray-300 text-blue-600"
                      />
                      <span className="text-sm font-semibold text-gray-700">{label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div>
                <label className="block text-sm font-bold text-[var(--color-text)] mb-2">
                  سایر بیماری‌ها
                </label>
                <textarea
                  rows="2"
                  value={healthData.other_conditions}
                  onChange={e =>
                    setHealthData({ ...healthData, other_conditions: e.target.value })
                  }
                  className="w-full border border-[var(--color-border)] rounded-xl p-3 bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-[var(--color-primary-light)] transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[var(--color-text)] mb-2">
                  توضیحات و مراقبت‌های ویژه
                </label>
                <textarea
                  rows="3"
                  placeholder="هرگونه نکته پزشکی که کادر درمان یا نزدیکان باید بدانند..."
                  value={healthData.special_conditions}
                  onChange={e =>
                    setHealthData({ ...healthData, special_conditions: e.target.value })
                  }
                  className="w-full border border-[var(--color-border)] rounded-xl p-3 bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-[var(--color-primary-light)] transition-all"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                {healthData.id ? (
                  <button
                    type="button"
                    onClick={() => setIsEditingHealth(false)}
                    className="px-4 py-2 border border-[var(--color-border)] rounded-xl text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    انصراف
                  </button>
                ) : null}
                <button type="submit" className="btn btn-primary px-5 py-2 rounded-xl">
                  ذخیره اطلاعات سلامت
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-gray-50 rounded-xl p-4">
              <div>
                <span className="text-[var(--color-text-light)]">سن:</span>
                <span className="font-bold text-[var(--color-text)] mr-2">
                  {healthData.age || 'ثبت نشده'}
                </span>
              </div>
              <div>
                <span className="text-[var(--color-text-light)]">جنسیت:</span>
                <span className="font-bold text-[var(--color-text)] mr-2">
                  {healthData.gender === 'M'
                    ? 'مرد'
                    : healthData.gender === 'F'
                      ? 'زن'
                      : 'ثبت نشده'}
                </span>
              </div>
              <div>
                <span className="text-[var(--color-text-light)]">تحصیلات:</span>
                <span className="font-bold text-[var(--color-text)] mr-2">
                  {EDUCATION_LABELS[healthData.education] || 'ثبت نشده'}
                </span>
              </div>
              <div>
                <span className="text-[var(--color-text-light)]">وضعیت زندگی:</span>
                <span className="font-bold text-[var(--color-text)] mr-2">
                  {LIVING_LABELS[healthData.living_status] || 'ثبت نشده'}
                </span>
              </div>
              <div>
                <span className="text-[var(--color-text-light)]">گروه خونی:</span>
                <span className="font-bold text-[var(--color-text)] mr-2">
                  {healthData.blood_type || 'ثبت نشده'}
                </span>
              </div>
              <div>
                <span className="text-[var(--color-text-light)]">حساسیت‌ها:</span>
                <span className="font-bold text-[var(--color-text)] mr-2">
                  {healthData.allergies || 'ندارد / ثبت نشده'}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[var(--color-text-light)]">بیماری‌های زمینه‌ای:</span>
                <span className="font-bold text-[var(--color-text)] mr-2">
                  {healthData.chronic_diseases || 'ندارد / ثبت نشده'}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[var(--color-text-light)]">وضعیت‌های سلامت:</span>
                <span className="font-bold text-[var(--color-text)] mr-2">
                  {HEALTH_CONDITION_OPTIONS.filter(([field]) => healthData[field])
                    .map(([, label]) => label)
                    .join('، ') || 'موردی ثبت نشده'}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[var(--color-text-light)]">سایر بیماری‌ها:</span>
                <span className="font-bold text-[var(--color-text)] mr-2">
                  {healthData.other_conditions || 'موردی ثبت نشده'}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[var(--color-text-light)]">مراقبت‌های ویژه:</span>
                <p className="font-medium text-[var(--color-text)] mt-1">
                  {healthData.special_conditions || 'توضیحاتی ثبت نشده است.'}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* بخش مخاطب اضطراری */}
        <section className="rounded-xl border border-[var(--color-border)] bg-white p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-[var(--color-text)] flex items-center gap-2">
              <span>📞</span> مخاطب اضطراری
            </h2>
            {!isEditingEmergency && (
              <button
                onClick={() => setIsEditingEmergency(true)}
                className="text-sm font-semibold text-[var(--color-primary)] hover:underline"
              >
                ویرایش اطلاعات
              </button>
            )}
          </div>

          {isEditingEmergency ? (
            <form onSubmit={handleEmergencySubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[var(--color-text)] mb-2">
                  نام و نام خانوادگی مخاطب
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: علی رضایی"
                  value={emergencyData.name}
                  onChange={e => setEmergencyData({ ...emergencyData, name: e.target.value })}
                  className="w-full border border-[var(--color-border)] rounded-xl p-3 bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-[var(--color-primary-light)] transition-all"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-gray-700">نسبت</label>

                <select
                  required
                  value={emergencyData.relation}
                  onChange={e =>
                    setEmergencyData({
                      ...emergencyData,
                      relation: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">انتخاب کنید</option>
                  <option value="spouse">همسر</option>
                  <option value="child">فرزند</option>
                  <option value="nurse">پرستار</option>
                  <option value="other">سایر</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-[var(--color-text)] mb-2">
                  شماره تماس اضطراری
                </label>
                <input
                  type="tel"
                  required
                  placeholder="مثال: 09123456789"
                  value={emergencyData.phone}
                  onChange={e => setEmergencyData({ ...emergencyData, phone: e.target.value })}
                  className="w-full border border-[var(--color-border)] text-left rounded-xl p-3 bg-gray-50 focus:bg-white outline-none focus:ring-2 focus:ring-[var(--color-primary-light)] transition-all dir-ltr"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                {emergencyData.name || emergencyData.phone ? (
                  <button
                    type="button"
                    onClick={() => setIsEditingEmergency(false)}
                    className="px-4 py-2 border border-[var(--color-border)] rounded-xl text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    انصراف
                  </button>
                ) : null}
                <button type="submit" className="btn btn-primary px-5 py-2 rounded-xl">
                  ذخیره مخاطب اضطراری
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm bg-gray-50 rounded-xl p-4">
              <div>
                <span className="text-[var(--color-text-light)]">نام مخاطب:</span>
                <span className="font-bold text-[var(--color-text)] mr-2">
                  {emergencyData.name || 'ثبت نشده'}
                </span>
              </div>
              <div>
                <span className="text-[var(--color-text-light)]">نسبت:</span>
                <span className="font-bold text-[var(--color-text)] mr-2">
                  {emergencyData.relation_display || 'ثبت نشده'}
                </span>
              </div>
              <div>
                <span className="text-[var(--color-text-light)]">شماره تماس:</span>
                <span className="font-bold text-[var(--color-text)] mr-2 dir-ltr inline-block">
                  {emergencyData.phone || 'ثبت نشده'}
                </span>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
