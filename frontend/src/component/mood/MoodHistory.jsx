import { useEffect, useState } from 'react'
import moodService from '../../Services/moodService'
import { toJalali } from '../../utils/dateUtils'
import {
  Activity,
  AlertTriangle,
  BedDouble,
  Brain,
  Check,
  CloudRain,
  Eye,
  Frown,
  Inbox,
  Laugh,
  LoaderCircle,
  Meh,
  NotebookPen,
  Smile,
  X,
  Zap,
} from 'lucide-react'

const MOOD_ICONS = {
  1: {
    Icon: CloudRain,
    color: 'text-red-500',
    bg: 'bg-red-50',
  },
  2: {
    Icon: Frown,
    color: 'text-orange-500',
    bg: 'bg-orange-50',
  },
  3: {
    Icon: Meh,
    color: 'text-slate-500',
    bg: 'bg-slate-100',
  },
  4: {
    Icon: Smile,
    color: 'text-emerald-500',
    bg: 'bg-emerald-50',
  },
  5: {
    Icon: Laugh,
    color: 'text-sky-500',
    bg: 'bg-sky-50',
  },
}

const DEFAULT_MOOD = MOOD_ICONS[3]

const getMoodAppearance = score => MOOD_ICONS[score] || DEFAULT_MOOD

const EMPTY_TEXT = 'ثبت نشده'

export default function MoodHistory() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)

  const [selectedEntry, setSelectedEntry] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState('')

  useEffect(() => {
    let isMounted = true

    moodService
      .getEntries()
      .then(response => {
        if (!isMounted) return

        const data = response.data
        setEntries(Array.isArray(data) ? data : (data?.results ?? []))
      })
      .catch(error => {
        console.error('خطا در دریافت تاریخچه حال:', error)

        if (isMounted) {
          setEntries([])
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  const openDetails = async entryId => {
    setSelectedEntry(null)
    setDetailError('')
    setDetailLoading(true)

    try {
      const response = await moodService.getEntry(entryId)
      setSelectedEntry(response.data)
    } catch (error) {
      console.error('خطا در دریافت جزئیات:', error)
      setDetailError('دریافت جزئیات ثبت با خطا مواجه شد.')
    } finally {
      setDetailLoading(false)
    }
  }

  const closeDetails = () => {
    if (detailLoading) return

    setSelectedEntry(null)
    setDetailError('')
  }

  const isModalOpen = detailLoading || Boolean(detailError) || Boolean(selectedEntry)

  if (loading) {
    return (
      <div className="py-10 sm:py-12 text-center">
        <LoaderCircle
          className="mx-auto h-10 w-10 animate-spin text-[var(--color-primary)] sm:h-12 sm:w-12"
          strokeWidth={2}
          aria-hidden="true"
        />

        <p className="mt-4 text-base sm:text-lg text-[var(--color-text-light)]">
          در حال بارگذاری...
        </p>
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="py-10 sm:py-12 px-4 text-center bg-white rounded-2xl shadow-md sm:shadow-lg">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 sm:h-20 sm:w-20">
          <Inbox
            className="h-8 w-8 text-slate-500 sm:h-10 sm:w-10"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </span>

        <p className="mt-4 text-lg sm:text-xl font-bold text-[var(--color-text)]">
          هنوز ثبتی ندارید
        </p>

        <p className="mt-2 text-sm sm:text-base text-[var(--color-text-light)]">
          اولین حال خود را ثبت کنید!
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-3 sm:space-y-4">
        {entries.map(entry => {
          const moodAppearance = getMoodAppearance(entry.mood_score)
          const MoodIcon = moodAppearance.Icon

          return (
            <div
              key={entry.id}
              className="
        border border-[var(--color-border)] bg-white p-4 shadow-sm
        transition-all duration-200 hover:border-blue-200 hover:shadow-md
        sm:p-5 md:p-6
      "
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                  <span
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full sm:h-16 sm:w-16 ${moodAppearance.bg}`}
                    aria-hidden="true"
                  >
                    <MoodIcon
                      className={`h-8 w-8 sm:h-9 sm:w-9 ${moodAppearance.color}`}
                      strokeWidth={2.2}
                    />
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-base font-bold text-[var(--color-text)] sm:text-lg">
                      {entry.mood_display || EMPTY_TEXT}
                    </p>

                    <p className="mt-1 text-sm text-[var(--color-text-light)] sm:text-base">
                      {toJalali(entry.date, entry.time)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openDetails(entry.id)}
                  className="
            inline-flex min-h-11 w-full items-center justify-center gap-2
            rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700
            transition-colors hover:bg-blue-100 focus:outline-none
            focus:ring-2 focus:ring-blue-400 active:bg-blue-200
            sm:w-auto sm:text-base
          "
                  aria-label={`مشاهده جزئیات حال ${entry.mood_display || ''}`}
                  title="مشاهده جزئیات"
                >
                  <Eye className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
                  <span>جزئیات</span>
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {isModalOpen && (
        <div
          className="
            fixed inset-0 z-50 flex items-end sm:items-center justify-center
            p-0 sm:p-4 bg-black/50 backdrop-blur-[2px]
          "
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              closeDetails()
            }
          }}
          role="presentation"
        >
          <div
            dir="rtl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mood-detail-title"
            className="
              relative w-full sm:max-w-2xl
              max-h-[92vh] sm:max-h-[90vh]
              overflow-y-auto bg-white
              rounded-t-3xl sm:rounded-3xl
              shadow-2xl
              animate-[modalUp_0.25s_ease-out]
            "
          >
            <div
              className="
                sticky top-0 z-10 flex items-center justify-between gap-3
                p-4 sm:p-5 bg-white border-b
                border-[var(--color-border)]
              "
            >
              <h2
                id="mood-detail-title"
                className="text-lg sm:text-xl font-bold text-[var(--color-text)]"
              >
                جزئیات ثبت حال
              </h2>

              <button
                type="button"
                onClick={closeDetails}
                disabled={detailLoading}
                className="
                  flex items-center justify-center
                  w-10 h-10 sm:w-11 sm:h-11
                  text-xl text-gray-500 rounded-full
                  transition-all duration-200
                  hover:bg-gray-100 hover:text-gray-800 active:scale-95
                  disabled:cursor-not-allowed disabled:opacity-50
                "
                aria-label="بستن پنجره"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 sm:p-6">
              {detailLoading && (
                <div className="py-10 sm:py-12 text-center">
                  <LoaderCircle
                    className="mx-auto h-10 w-10 animate-spin text-[var(--color-primary)] sm:h-12 sm:w-12"
                    strokeWidth={2}
                    aria-hidden="true"
                  />

                  <p className="mt-4 text-sm sm:text-base text-[var(--color-text-light)]">
                    در حال دریافت جزئیات...
                  </p>
                </div>
              )}

              {!detailLoading && detailError && (
                <div className="py-8 text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
                    <AlertTriangle
                      className="h-7 w-7 text-red-500"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  </span>

                  <p className="mt-4 text-sm sm:text-base font-bold text-red-600 leading-7">
                    {detailError}
                  </p>

                  <button
                    type="button"
                    onClick={closeDetails}
                    className="
                      min-h-11 px-5 py-2.5 mt-5 text-white
                      bg-red-500 rounded-xl hover:bg-red-600
                      transition-all duration-200 active:scale-95
                    "
                  >
                    بستن
                  </button>
                </div>
              )}

              {!detailLoading && selectedEntry && <MoodDetail entry={selectedEntry} />}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function MoodDetail({ entry }) {
  const moodAppearance = getMoodAppearance(entry.mood_score)
  const MoodIcon = moodAppearance.Icon

  return (
    <div className="space-y-5 sm:space-y-6">
      <div
        className={`
          flex items-center justify-center gap-3 p-4 text-right
          sm:justify-start sm:gap-4 sm:p-5
          ${moodAppearance.bg}
        `}
      >
        <span
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white sm:h-16 sm:w-16"
          aria-hidden="true"
        >
          <MoodIcon
            className={`h-8 w-8 sm:h-10 sm:w-10 ${moodAppearance.color}`}
            strokeWidth={2.2}
          />
        </span>

        <div className="min-w-0">
          <p className="text-base font-bold text-[var(--color-text)] sm:text-xl">
            {entry.mood_display || EMPTY_TEXT}
          </p>

          <p className="mt-1 text-xs text-[var(--color-text-light)] sm:text-base">
            {toJalali(entry.date, entry.time)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-4">
        <DetailBox
          Icon={BedDouble}
          iconColor="text-indigo-500"
          iconBg="bg-indigo-50"
          title="کیفیت خواب"
          value={entry.sleep_display || EMPTY_TEXT}
        />

        <DetailBox
          Icon={Zap}
          iconColor="text-amber-500"
          iconBg="bg-amber-50"
          title="سطح انرژی"
          value={entry.energy_display || EMPTY_TEXT}
        />

        <DetailBox
          Icon={Brain}
          iconColor="text-rose-500"
          iconBg="bg-rose-50"
          title="سطح اضطراب"
          value={entry.anxiety_display || EMPTY_TEXT}
        />
      </div>

      <section>
        <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-[var(--color-text)] sm:text-lg">
          <Activity
            className="h-5 w-5 text-[var(--color-primary)]"
            strokeWidth={2.2}
            aria-hidden="true"
          />
          فعالیت‌ها
        </h3>

        {entry.activities?.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {entry.activities.map(activity => (
              <span
                key={activity.id}
                className="
                  inline-flex items-center gap-2 rounded-full bg-green-50
                  px-3 py-2 text-sm text-green-700 sm:px-4 sm:text-base
                "
              >
                <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                <span>{activity.name}</span>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[var(--color-text-light)] sm:text-base">
            فعالیتی ثبت نشده است.
          </p>
        )}
      </section>

      <section>
        <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-[var(--color-text)] sm:text-lg">
          <NotebookPen
            className="h-5 w-5 text-[var(--color-primary)]"
            strokeWidth={2.2}
            aria-hidden="true"
          />
          یادداشت
        </h3>

        <p
          className="
            min-h-24 bg-gray-50 p-4 text-sm leading-8
            text-[var(--color-text)] whitespace-pre-wrap
            sm:p-5 sm:text-base
          "
        >
          {entry.note?.trim() || 'یادداشتی ثبت نشده است.'}
        </p>
      </section>
    </div>
  )
}

function DetailBox({ Icon, iconColor, iconBg, title, value }) {
  return (
    <div
      className="
        flex min-h-32 flex-col items-center justify-center
        border border-gray-100 bg-gray-50 p-3 text-center
        sm:min-h-40 sm:p-5
      "
    >
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-full sm:h-12 sm:w-12 ${iconBg}`}
        aria-hidden="true"
      >
        <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${iconColor}`} strokeWidth={2.2} />
      </span>

      <p className="mt-3 text-xs text-[var(--color-text-light)] sm:text-base">{title}</p>

      <p className="mt-1 text-sm font-bold text-[var(--color-text)] sm:text-lg">{value}</p>
    </div>
  )
}
