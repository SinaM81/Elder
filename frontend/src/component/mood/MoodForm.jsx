import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import moodService from '../../Services/moodService'
import { toJalali } from '../../utils/dateUtils'

const MOOD_OPTIONS = [
  { score: 1, emoji: '😢', label: 'خیلی بد' },
  { score: 2, emoji: '😟', label: 'بد' },
  { score: 3, emoji: '😐', label: 'معمولی' },
  { score: 4, emoji: '😊', label: 'خوب' },
  { score: 5, emoji: '😄', label: 'عالی' },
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
      Object.entries(formData).filter(([, value]) => value !== null),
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
          'خطای داخلی سرور رخ داد. احتمالاً برای این تاریخ قبلاً حال ثبت شده یا تنظیمات مدل و Serializer مشکل دارد.',
        )
      } else {
        setError(getApiErrorMessage(requestError))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map(stepNumber => (
          <div
            key={stepNumber}
            className="flex-1 flex items-center gap-2"
          >
            <div
              className={`h-2 flex-1 rounded-full transition-all ${
                step >= stepNumber
                  ? 'bg-[var(--color-primary)]'
                  : 'bg-gray-200'
              }`}
            />
          </div>
        ))}

        <span className="text-sm text-[var(--color-text-light)] mr-2">
          مرحله {step} از ۳
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-lg whitespace-pre-line"
        >
          {error}
        </div>
      )}

      {step === 1 && (
        <div>
          <h3 className="text-xl font-bold text-[var(--color-text)] mb-6">
            امروز حالتان چطور است؟
          </h3>

          <div className="flex flex-wrap justify-center gap-4 mb-8">
            {MOOD_OPTIONS.map(mood => (
              <button
                key={mood.score}
                type="button"
                onClick={() => handleMoodSelect(mood.score)}
                aria-pressed={formData.mood_score === mood.score}
                className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all hover:scale-105 ${
                  formData.mood_score === mood.score
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)] shadow-md'
                    : 'border-gray-200 hover:border-[var(--color-primary)]'
                }`}
              >
                <span className="text-5xl">{mood.emoji}</span>
                <span className="text-base font-bold text-[var(--color-text)]">
                  {mood.label}
                </span>
              </button>
            ))}
          </div>

          <div className="mb-6">
            <span className="block text-lg font-bold text-[var(--color-text)] mb-2">
              📅 تاریخ
            </span>

            <div className="w-full px-4 py-3 border-2 border-[var(--color-border)] rounded-xl text-lg bg-white text-right">
              {toJalali(formData.date)}
            </div>
          </div>

          <button
            type="button"
            onClick={goToStepTwo}
            disabled={!formData.mood_score}
            className="btn btn-primary w-full text-xl py-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            مرحله بعد ←
          </button>
        </div>
      )}

      {step === 2 && (
        <div>
          <h3 className="text-xl font-bold text-[var(--color-text)] mb-6">
            جزئیات بیشتر
          </h3>

          <div className="mb-8">
            <span className="block text-lg font-bold text-[var(--color-text)] mb-3">
              🏃 فعالیت‌های امروز (اختیاری)
            </span>

            {activitiesLoading && (
              <p className="text-[var(--color-text-light)]">
                در حال دریافت فعالیت‌ها...
              </p>
            )}

            {!activitiesLoading && activities.length === 0 && (
              <p className="text-[var(--color-text-light)]">
                فعالیتی برای انتخاب وجود ندارد.
              </p>
            )}

            {!activitiesLoading && activities.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {activities.map(activity => (
                  <button
                    key={activity.id}
                    type="button"
                    onClick={() => toggleActivity(activity.id)}
                    aria-pressed={formData.activity_ids.includes(activity.id)}
                    className={`px-4 py-2 rounded-full border-2 text-base transition-all ${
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
            label="😴 کیفیت خواب"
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
            label="⚡ سطح انرژی"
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
            label="😰 سطح اضطراب"
            options={ANXIETY_OPTIONS}
            value={formData.anxiety_level}
            onChange={value =>
              setFormData(previous => ({
                ...previous,
                anxiety_level: value,
              }))
            }
          />

          <div className="flex gap-4 mt-6">
            <button
              type="button"
              onClick={() => {
                setError('')
                setStep(1)
              }}
              className="btn flex-1 text-lg py-4 bg-gray-100 text-[var(--color-text)] hover:bg-gray-200 rounded-xl"
            >
              → مرحله قبل
            </button>

            <button
              type="button"
              onClick={goToStepThree}
              className="btn btn-primary flex-1 text-lg py-4"
            >
              مرحله بعد ←
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <h3 className="text-xl font-bold text-[var(--color-text)] mb-6">
            یادداشت
          </h3>

          <div className="mb-8">
            <label
              htmlFor="mood-note"
              className="block text-lg font-bold text-[var(--color-text)] mb-2"
            >
              📝 یادداشت (اختیاری)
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
              className="w-full px-4 py-3 border-2 border-[var(--color-border)] rounded-xl text-lg focus:border-[var(--color-primary)] focus:outline-none resize-none"
            />
          </div>

          <div className="bg-[var(--color-primary-light)] rounded-xl p-6 mb-6">
            <h4 className="font-bold text-lg mb-3">
              خلاصه ثبت شما:
            </h4>

            <p className="text-lg">
              حال:{' '}
              {
                MOOD_OPTIONS.find(
                  mood => mood.score === formData.mood_score,
                )?.emoji
              }{' '}
              {
                MOOD_OPTIONS.find(
                  mood => mood.score === formData.mood_score,
                )?.label
              }
            </p>

            <p>تاریخ: {toJalali(formData.date)}</p>

            {formData.sleep_quality !== null && (
              <p>
                خواب:{' '}
                {
                  SLEEP_OPTIONS.find(
                    option => option.value === formData.sleep_quality,
                  )?.label
                }
              </p>
            )}

            {formData.energy_level !== null && (
              <p>
                انرژی:{' '}
                {
                  ENERGY_OPTIONS.find(
                    option => option.value === formData.energy_level,
                  )?.label
                }
              </p>
            )}

            {formData.anxiety_level !== null && (
              <p>
                اضطراب:{' '}
                {
                  ANXIETY_OPTIONS.find(
                    option => option.value === formData.anxiety_level,
                  )?.label
                }
              </p>
            )}

            {formData.activity_ids.length > 0 && (
              <p>
                فعالیت‌ها:{' '}
                {activities
                  .filter(activity =>
                    formData.activity_ids.includes(activity.id),
                  )
                  .map(activity => activity.name)
                  .join('، ')}
              </p>
            )}
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => {
                setError('')
                setStep(2)
              }}
              disabled={loading}
              className="btn flex-1 text-lg py-4 bg-gray-100 text-[var(--color-text)] hover:bg-gray-200 rounded-xl disabled:opacity-50"
            >
              → مرحله قبل
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="btn btn-primary flex-1 text-xl py-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '⏳ در حال ثبت...' : '✅ ثبت نهایی'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function RatingSelector({ label, options, value, onChange }) {
  return (
    <div className="mb-6">
      <span className="block text-lg font-bold text-[var(--color-text)] mb-3">
        {label}
      </span>

      <div className="flex flex-wrap gap-3">
        {options.map(option => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={value === option.value}
            className={`px-4 py-2 rounded-xl border-2 text-base transition-all ${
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
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.number.isRequired,
      label: PropTypes.string.isRequired,
    }),
  ).isRequired,
  value: PropTypes.number,
  onChange: PropTypes.func.isRequired,
}

RatingSelector.defaultProps = {
  value: null,
}
