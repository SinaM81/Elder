import { useEffect, useState } from 'react'
import moodService from '../../Services/moodService'
import { toJalali } from '../../utils/dateUtils'

const MOOD_EMOJIS = {
  1: '😢',
  2: '😟',
  3: '😐',
  4: '😊',
  5: '😄',
}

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
        <span className="text-4xl sm:text-5xl animate-pulse">⏳</span>

        <p className="mt-4 text-base sm:text-lg text-[var(--color-text-light)]">
          در حال بارگذاری...
        </p>
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="py-10 sm:py-12 px-4 text-center bg-white rounded-2xl shadow-md sm:shadow-lg">
        <span className="text-5xl sm:text-6xl">📭</span>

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
        {entries.map(entry => (
          <div
            key={entry.id}
            className="
              p-4 sm:p-5 md:p-6 bg-white border rounded-2xl shadow-sm
              border-[var(--color-border)]
              transition-all duration-200 hover:shadow-md
            "
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <span
                  className="text-4xl sm:text-5xl shrink-0"
                  role="img"
                  aria-label={entry.mood_display || 'وضعیت حال'}
                >
                  {MOOD_EMOJIS[entry.mood_score] || '😐'}
                </span>

                <div className="min-w-0">
                  <p className="text-base sm:text-lg font-bold text-[var(--color-text)] truncate">
                    {entry.mood_display || EMPTY_TEXT}
                  </p>

                  <p className="mt-1 text-sm sm:text-base text-[var(--color-text-light)]">
                    {toJalali(entry.date, entry.time)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openDetails(entry.id)}
                className="
                  inline-flex items-center justify-center gap-2
                  w-full sm:w-auto min-h-11
                  px-4 py-2.5 rounded-xl
                  text-sm sm:text-base font-bold
                  text-blue-600 bg-blue-50
                  transition-all duration-200
                  hover:bg-blue-100 active:scale-95
                  focus:outline-none focus:ring-2 focus:ring-blue-400
                "
                aria-label={`مشاهده جزئیات حال ${entry.mood_display || ''}`}
                title="مشاهده جزئیات"
              >
                <span aria-hidden="true">👁️</span>
                <span>جزئیات</span>
              </button>
            </div>
          </div>
        ))}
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
                ✕
              </button>
            </div>

            <div className="p-4 sm:p-6">
              {detailLoading && (
                <div className="py-10 sm:py-12 text-center">
                  <span className="text-4xl sm:text-5xl animate-pulse">⏳</span>

                  <p className="mt-4 text-sm sm:text-base text-[var(--color-text-light)]">
                    در حال دریافت جزئیات...
                  </p>
                </div>
              )}

              {!detailLoading && detailError && (
                <div className="py-8 text-center">
                  <span className="text-5xl">⚠️</span>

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
  return (
    <div className="space-y-5 sm:space-y-6">
      <div
        className="
    flex items-center justify-center sm:justify-start
    gap-3 sm:gap-4
    p-3 sm:p-5
    bg-blue-50 rounded-2xl
    text-right
  "
      >
        <span
          className="text-4xl sm:text-6xl shrink-0 leading-none"
          role="img"
          aria-label={entry.mood_display || 'وضعیت حال'}
        >
          {MOOD_EMOJIS[entry.mood_score] || '😐'}
        </span>

        <div className="min-w-0">
          <p className="text-base sm:text-xl font-bold text-[var(--color-text)]">
            {entry.mood_display || EMPTY_TEXT}
          </p>

          <p className="mt-1 text-xs sm:text-base text-[var(--color-text-light)]">
            {toJalali(entry.date, entry.time)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-4">
        <DetailBox icon="😴" title="کیفیت خواب" value={entry.sleep_display || EMPTY_TEXT} />

        <DetailBox icon="⚡" title="سطح انرژی" value={entry.energy_display || EMPTY_TEXT} />

        <DetailBox icon="🧘" title="سطح اضطراب" value={entry.anxiety_display || EMPTY_TEXT} />
      </div>

      <section>
        <h3 className="mb-3 text-base sm:text-lg font-bold text-[var(--color-text)]">فعالیت‌ها</h3>

        {entry.activities?.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {entry.activities.map(activity => (
              <span
                key={activity.id}
                className="
                  inline-flex items-center gap-2
                  px-3 sm:px-4 py-2
                  text-sm sm:text-base
                  bg-green-50 text-green-700 rounded-full
                "
              >
                <span>{activity.icon || '✅'}</span>
                <span>{activity.name}</span>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm sm:text-base text-[var(--color-text-light)]">
            فعالیتی ثبت نشده است.
          </p>
        )}
      </section>

      <section>
        <h3 className="mb-3 text-base sm:text-lg font-bold text-[var(--color-text)]">یادداشت</h3>

        <p className="p-4 sm:p-5 leading-8 whitespace-pre-wrap bg-gray-50 rounded-2xl text-sm sm:text-base text-[var(--color-text)]">
          {entry.note?.trim() || 'یادداشتی ثبت نشده است.'}
        </p>
      </section>
    </div>
  )
}

function DetailBox({ icon, title, value }) {
  return (
    <div
      className="
        flex flex-col items-center justify-center
        min-h-32 sm:min-h-40
        p-3 sm:p-5
        text-center
        border border-gray-100
        rounded-xl sm:rounded-2xl
        bg-gray-50
      "
    >
      <span className="text-2xl sm:text-4xl leading-none" aria-hidden="true">
        {icon}
      </span>

      <p
        className="
          mt-2
          text-xs sm:text-base
          text-[var(--color-text-light)]
        "
      >
        {title}
      </p>

      <p
        className="
          mt-1
          text-sm sm:text-lg
          font-bold
          text-[var(--color-text)]
        "
      >
        {value}
      </p>
    </div>
  )
}
