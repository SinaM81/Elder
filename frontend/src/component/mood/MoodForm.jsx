import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import moodService from '../../Services/moodService'
import { toJalali } from '../../utils/dateUtils'
import {
  Activity,
  BedDouble,
  CalendarDays,
  CloudRain,
  Frown,
  Laugh,
  Meh,
  NotebookPen,
  Smile,
  TriangleAlert,
  Zap,
} from 'lucide-react'

const MOOD_OPTIONS = [
  {
    score: 1,
    Icon: CloudRain,
    label: 'خیلی بد',
    color: 'text-red-500',
    bg: 'bg-red-50',
    ring: 'ring-red-200',
  },
  {
    score: 2,
    Icon: Frown,
    label: 'بد',
    color: 'text-orange-500',
    bg: 'bg-orange-50',
    ring: 'ring-orange-200',
  },
  {
    score: 3,
    Icon: Meh,
    label: 'معمولی',
    color: 'text-slate-500',
    bg: 'bg-slate-50',
    ring: 'ring-slate-200',
  },
  {
    score: 4,
    Icon: Smile,
    label: 'خوب',
    color: 'text-emerald-500',
    bg: 'bg-emerald-50',
    ring: 'ring-emerald-200',
  },
  {
    score: 5,
    Icon: Laugh,
    label: 'عالی',
    color: 'text-sky-500',
    bg: 'bg-sky-50',
    ring: 'ring-sky-200',
  },
]

const SLEEP_OPTIONS = [
  { value: 1, label: 'خیلی بد' },
  { value: 2, label: 'بد' },
  { value: 3, label: 'معمولی' },
  { value: 4, label: 'خوب' },
  { value: 5, label: 'عالی' },
]

const ENERGY_OPTIONS = [
  { value: 1, label: 'خیلی کم' },
  { value: 2, label: 'کم' },
  { value: 3, label: 'متوسط' },
  { value: 4, label: 'زیاد' },
  { value: 5, label: 'خیلی زیاد' },
]

const ANXIETY_OPTIONS = [
  { value: 1, label: 'بدون اضطراب' },
  { value: 2, label: 'کم' },
  { value: 3, label: 'متوسط' },
  { value: 4, label: 'زیاد' },
  { value: 5, label: 'خیلی زیاد' },
]

const getLocalGregorianDate = () => {
  const now = new Date()

  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const getInitialFormData = () => ({
  mood_score: null,
  note: '',
  activity_ids: [],
  sleep_quality: null,
  energy_level: null,
  anxiety_level: null,
  date: getLocalGregorianDate(),
})

const getApiErrorMessage = error => {
  const responseData = error.response?.data

  if (!responseData) {
    if (error.request) {
      return 'پاسخی از سرور دریافت نشد. وضعیت سرور را بررسی کنید.'
    }

    return error.message || 'خطا در ارسال اطلاعات'
  }

  if (typeof responseData === 'string') {
    return responseData
  }

  if (responseData.detail) {
    return Array.isArray(responseData.detail)
      ? responseData.detail.join('، ')
      : String(responseData.detail)
  }

  if (typeof responseData === 'object') {
    const fieldNames = {
      mood_score: 'حال',
      note: 'یادداشت',
      activity_ids: 'فعالیت‌ها',
      sleep_quality: 'کیفیت خواب',
      energy_level: 'سطح انرژی',
      anxiety_level: 'سطح اضطراب',
      date: 'تاریخ',
      time: 'ساعت',
      non_field_errors: 'خطا',
    }

    const messages = Object.entries(responseData).flatMap(([field, value]) => {
      const fieldName = fieldNames[field] || field
      const errors = Array.isArray(value) ? value : [value]

      return errors.map(item => {
        if (typeof item === 'object' && item !== null) {
          return `${fieldName}: ${JSON.stringify(item)}`
        }

        return `${fieldName}: ${String(item)}`
      })
    })

    if (messages.length > 0) {
      return messages.join('\n')
    }
  }

  return 'خطا در ثبت اطلاعات'
}
const getSelectedMood = moodScore => MOOD_OPTIONS.find(mood => mood.score === moodScore) || null

export default function MoodForm({ onSuccess }) {
  const [formData, setFormData] = useState(getInitialFormData)
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(false)
  const [activitiesLoading, setActivitiesLoading] = useState(true)
  const [error, setError] = useState('')
  const [step, setStep] = useState(1)

  useEffect(() => {
    let isMounted = true

    const fetchActivities = async () => {
      try {
        const response = await moodService.getActivities()
        const data = response.data?.results ?? response.data

        if (isMounted) {
          setActivities(Array.isArray(data) ? data : [])
        }
      } catch (requestError) {
        console.error('Get activities error:', requestError)

        if (isMounted) {
          setActivities([])
        }
      } finally {
        if (isMounted) {
          setActivitiesLoading(false)
        }
      }
    }

    fetchActivities()

    return () => {
      isMounted = false
    }
  }, [])

  const handleMoodSelect = score => {
    setError('')
    setFormData(previous => ({
      ...previous,
      mood_score: score,
    }))
  }

  const toggleActivity = id => {
    setFormData(previous => ({
      ...previous,
      activity_ids: previous.activity_ids.includes(id)
        ? previous.activity_ids.filter(activityId => activityId !== id)
        : [...previous.activity_ids, id],
    }))
  }

  const goToStepTwo = () => {
    if (!formData.mood_score) {
      setError('لطفاً حال خود را انتخاب کنید')
      return
    }

    setError('')
    setStep(2)
  }

  const goToStepThree = () => {
    setError('')
    setStep(3)
  }

  const handleSubmit = async () => {
    if (loading) {
      return
    }

    if (!formData.mood_score) {
      setError('لطفاً حال خود را انتخاب کنید')
      setStep(1)
      return
    }

    setLoading(true)
    setError('')

    const payload = Object.fromEntries(
      Object.entries(formData).filter(([, value]) => value !== null)
    )

    try {
      const response = await moodService.createEntry(payload)

      console.log('Mood entry created:', response.data)

      setFormData(getInitialFormData())
      setStep(1)

      await Promise.resolve(onSuccess(response.data))
    } catch (requestError) {
      console.error('Mood registration error:', {
        status: requestError.response?.status,
        data: requestError.response?.data,
        payload,
        message: requestError.message,
      })

      if (requestError.response?.status === 500) {
        setError(
          'خطای داخلی سرور رخ داد. احتمالاً برای این تاریخ قبلاً حال ثبت شده یا تنظیمات مدل و Serializer مشکل دارد.'
        )
      } else {
        setError(getApiErrorMessage(requestError))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-2xl shadow-md sm:shadow-lg p-4 sm:p-6 md:p-8">
      <div className="mb-6 sm:mb-8">
        <div className="flex items-center gap-1.5 sm:gap-2">
          {[1, 2, 3].map(stepNumber => (
            <div key={stepNumber} className="flex-1 flex items-center">
              <div
                className={`h-2 flex-1 rounded-full transition-all ${
                  step >= stepNumber ? 'bg-[var(--color-primary)]' : 'bg-gray-200'
                }`}
              />
            </div>
          ))}
        </div>

        <div className="mt-3 text-center sm:text-right">
          <span className="text-xs sm:text-sm text-[var(--color-text-light)]">
            مرحله {step} از ۳
          </span>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-700 px-3 py-3 sm:px-4 rounded-xl mb-5 sm:mb-6 text-sm sm:text-base leading-7 whitespace-pre-line"
        >
          {error}
        </div>
      )}

      {step === 1 && (
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-[var(--color-text)] mb-5 sm:mb-6 text-center sm:text-right">
            امروز حالتان چطور است؟
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8">
            {MOOD_OPTIONS.map(mood => {
              const Icon = mood.Icon
              const isSelected = formData.mood_score === mood.score

              return (
                <button
                  key={mood.score}
                  type="button"
                  onClick={() => handleMoodSelect(mood.score)}
                  aria-pressed={isSelected}
                  className={`flex flex-col items-center justify-center gap-2 min-h-28 sm:min-h-32 p-3 sm:p-4 rounded-2xl border-2 transition-all active:scale-95 sm:hover:scale-105 ${
                    isSelected
                      ? `border-[var(--color-primary)] ${mood.bg} shadow-md ring-2 ${mood.ring}`
                      : 'border-gray-200 hover:border-[var(--color-primary)]'
                  }`}
                >
                  <span
                    className={`flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full ${
                      isSelected ? 'bg-white' : mood.bg
                    }`}
                  >
                    <Icon className={`h-8 w-8 sm:h-9 sm:w-9 ${mood.color}`} strokeWidth={2.4} />
                  </span>

                  <span className="text-sm sm:text-base font-bold text-[var(--color-text)]">
                    {mood.label}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="mb-5 sm:mb-6">
            <span className="mb-2 flex items-center gap-2 text-base sm:text-lg font-bold text-[var(--color-text)]">
              <CalendarDays className="h-5 w-5 text-[var(--color-primary)]" strokeWidth={2.2} />
              تاریخ
            </span>

            <div className="w-full px-3 py-3 sm:px-4 border-2 border-[var(--color-border)] rounded-xl text-base sm:text-lg bg-white text-right">
              {toJalali(formData.date)}
            </div>
          </div>

          <button
            type="button"
            onClick={goToStepTwo}
            disabled={!formData.mood_score}
            className="btn btn-primary w-full text-base sm:text-xl py-3.5 sm:py-4 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            مرحله بعد ←
          </button>
        </div>
      )}

      {step === 2 && (
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-[var(--color-text)] mb-5 sm:mb-6 text-center sm:text-right">
            جزئیات بیشتر
          </h3>

          <div className="mb-6 sm:mb-8">
            <span className="block text-base sm:text-lg font-bold text-[var(--color-text)] mb-3">
              🏃 فعالیت‌های امروز{' '}
              <span className="text-sm font-normal text-[var(--color-text-light)]">(اختیاری)</span>
            </span>

            {activitiesLoading && (
              <p className="text-sm sm:text-base text-[var(--color-text-light)]">
                در حال دریافت فعالیت‌ها...
              </p>
            )}

            {!activitiesLoading && activities.length === 0 && (
              <p className="text-sm sm:text-base text-[var(--color-text-light)]">
                فعالیتی برای انتخاب وجود ندارد.
              </p>
            )}

            {!activitiesLoading && activities.length > 0 && (
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 sm:gap-3">
                {activities.map(activity => (
                  <button
                    key={activity.id}
                    type="button"
                    onClick={() => toggleActivity(activity.id)}
                    aria-pressed={formData.activity_ids.includes(activity.id)}
                    className={`min-h-11 px-3 py-2 sm:px-4 rounded-full border-2 text-sm sm:text-base transition-all active:scale-95 ${
                      formData.activity_ids.includes(activity.id)
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                        : 'border-gray-200 hover:border-[var(--color-primary)] text-[var(--color-text)]'
                    }`}
                  >
                    {activity.icon && `${activity.icon} `}
                    {activity.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <RatingSelector
            label="کیفیت خواب"
            Icon={BedDouble}
            options={SLEEP_OPTIONS}
            value={formData.sleep_quality}
            onChange={value =>
              setFormData(previous => ({
                ...previous,
                sleep_quality: value,
              }))
            }
          />

          <RatingSelector
            label="سطح انرژی"
            Icon={Zap}
            options={ENERGY_OPTIONS}
            value={formData.energy_level}
            onChange={value =>
              setFormData(previous => ({
                ...previous,
                energy_level: value,
              }))
            }
          />

          <RatingSelector
            label="سطح اضطراب"
            Icon={TriangleAlert}
            options={ANXIETY_OPTIONS}
            value={formData.anxiety_level}
            onChange={value =>
              setFormData(previous => ({
                ...previous,
                anxiety_level: value,
              }))
            }
          />

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-6">
            <button
              type="button"
              onClick={() => {
                setError('')
                setStep(1)
              }}
              className="btn w-full sm:flex-1 text-base sm:text-lg py-3.5 sm:py-4 bg-gray-100 text-[var(--color-text)] hover:bg-gray-200 rounded-xl"
            >
              → مرحله قبل
            </button>

            <button
              type="button"
              onClick={goToStepThree}
              className="btn btn-primary w-full sm:flex-1 text-base sm:text-lg py-3.5 sm:py-4 rounded-xl"
            >
              مرحله بعد ←
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-[var(--color-text)] mb-5 sm:mb-6 text-center sm:text-right">
            یادداشت
          </h3>

          <div className="mb-6 sm:mb-8">
            <label
              htmlFor="mood-note"
              className="mb-2 flex items-center gap-2 text-base sm:text-lg font-bold text-[var(--color-text)]"
            >
              <NotebookPen className="h-5 w-5 text-[var(--color-primary)]" strokeWidth={2.2} />
              <span>
                یادداشت{' '}
                <span className="text-sm font-normal text-[var(--color-text-light)]">
                  (اختیاری)
                </span>
              </span>
            </label>

            <textarea
              id="mood-note"
              value={formData.note}
              onChange={event =>
                setFormData(previous => ({
                  ...previous,
                  note: event.target.value,
                }))
              }
              placeholder="هر چیزی که می‌خواهید یادداشت کنید..."
              rows={4}
              maxLength={1000}
              className="w-full px-3 py-3 sm:px-4 border-2 border-[var(--color-border)] rounded-xl text-base sm:text-lg leading-7 focus:border-[var(--color-primary)] focus:outline-none resize-none"
            />
          </div>

          <div className="bg-[var(--color-primary-light)] rounded-xl p-4 sm:p-6 mb-5 sm:mb-6">
            <h4 className="font-bold text-base sm:text-lg mb-3">خلاصه ثبت شما:</h4>

            <div className="space-y-2 text-sm sm:text-base leading-7 text-[var(--color-text)]">
              <p>
                {(() => {
                  const selectedMood = getSelectedMood(formData.mood_score)

                  if (!selectedMood) {
                    return null
                  }

                  const SelectedMoodIcon = selectedMood.Icon

                  return (
                    <p className="flex items-center gap-2">
                      حال:
                      <span className="flex items-center gap-2 font-medium">
                        <SelectedMoodIcon
                          className={`h-5 w-5 ${selectedMood.color}`}
                          strokeWidth={2.2}
                        />
                        {selectedMood.label}
                      </span>
                    </p>
                  )
                })()}
              </p>

              <p>تاریخ: {toJalali(formData.date)}</p>

              {formData.sleep_quality !== null && (
                <p>
                  خواب:{' '}
                  {SLEEP_OPTIONS.find(option => option.value === formData.sleep_quality)?.label}
                </p>
              )}

              {formData.energy_level !== null && (
                <p>
                  انرژی:{' '}
                  {ENERGY_OPTIONS.find(option => option.value === formData.energy_level)?.label}
                </p>
              )}

              {formData.anxiety_level !== null && (
                <p>
                  اضطراب:{' '}
                  {ANXIETY_OPTIONS.find(option => option.value === formData.anxiety_level)?.label}
                </p>
              )}

              {formData.activity_ids.length > 0 && (
                <p>
                  فعالیت‌ها:{' '}
                  {activities
                    .filter(activity => formData.activity_ids.includes(activity.id))
                    .map(activity => activity.name)
                    .join('، ')}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => {
                setError('')
                setStep(2)
              }}
              disabled={loading}
              className="btn w-full sm:flex-1 text-base sm:text-lg py-3.5 sm:py-4 bg-gray-100 text-[var(--color-text)] hover:bg-gray-200 rounded-xl disabled:opacity-50"
            >
              → مرحله قبل
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="btn btn-primary w-full sm:flex-1 text-base sm:text-xl py-3.5 sm:py-4 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '⏳ در حال ثبت...' : '✅ ثبت نهایی'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function RatingSelector({ label, Icon, options, value, onChange }) {
  return (
    <div className="mb-5 sm:mb-6">
      <span className="mb-3 flex items-center gap-2 text-base sm:text-lg font-bold text-[var(--color-text)]">
        <Icon className="h-5 w-5 text-[var(--color-primary)]" strokeWidth={2.2} />
        {label}
      </span>

      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 sm:gap-3">
        {options.map(option => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={value === option.value}
            className={`min-h-11 px-3 py-2 sm:px-4 rounded-xl border-2 text-sm sm:text-base transition-all active:scale-95 ${
              value === option.value
                ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                : 'border-gray-200 hover:border-[var(--color-primary)] text-[var(--color-text)]'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

MoodForm.propTypes = {
  onSuccess: PropTypes.func.isRequired,
}

RatingSelector.propTypes = {
  label: PropTypes.string.isRequired,
  Icon: PropTypes.elementType.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.number.isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
  value: PropTypes.number,
  onChange: PropTypes.func.isRequired,
}

RatingSelector.defaultProps = {
  value: null,
}
