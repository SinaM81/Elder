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
        setEntries(Array.isArray(data) ? data : data?.results ?? [])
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

  const isModalOpen =
    detailLoading ||
    Boolean(detailError) ||
    Boolean(selectedEntry)

  if (loading) {
    return (
      <div className="py-12 text-center">
        <span className="text-4xl animate-pulse">⏳</span>

        <p className="mt-4 text-lg text-[var(--color-text-light)]">
          در حال بارگذاری...
        </p>
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="py-12 text-center bg-white rounded-2xl shadow-lg">
        <span className="text-6xl">📭</span>

        <p className="mt-4 text-xl font-bold text-[var(--color-text)]">
          هنوز ثبتی ندارید
        </p>

        <p className="mt-2 text-[var(--color-text-light)]">
          اولین حال خود را ثبت کنید!
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-4">
        {entries.map(entry => (
          <div
            key={entry.id}
            className="
              p-6 bg-white border rounded-2xl shadow-sm
              border-[var(--color-border)]
              transition-shadow hover:shadow-md
            "
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <span
                  className="text-4xl"
                  role="img"
                  aria-label={entry.mood_display || 'وضعیت حال'}
                >
                  {MOOD_EMOJIS[entry.mood_score] || '😐'}
                </span>

                <div>
                  <p className="text-lg font-bold text-[var(--color-text)]">
                    {entry.mood_display}
                  </p>

                  <p className="text-[var(--color-text-light)]">
                    {toJalali(entry.date, entry.time)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openDetails(entry.id)}
                className="
                  inline-flex items-center justify-center gap-2
                  px-4 py-2 rounded-xl
                  text-blue-600 bg-blue-50
                  transition-colors
                  hover:bg-blue-100
                  focus:outline-none focus:ring-2 focus:ring-blue-400
                "
                aria-label={`مشاهده جزئیات حال ${entry.mood_display}`}
                title="مشاهده جزئیات"
              >
                <span aria-hidden="true">👁️</span>
                <span className="font-bold">جزئیات</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div
          className="
            fixed inset-0 z-50 flex items-center justify-center
            p-4 bg-black/50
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
              relative w-full max-w-2xl max-h-[90vh]
              overflow-y-auto bg-white rounded-3xl shadow-2xl
            "
          >
            <div
              className="
                sticky top-0 z-10 flex items-center justify-between
                p-5 bg-white border-b
                border-[var(--color-border)]
              "
            >
              <h2
                id="mood-detail-title"
                className="text-xl font-bold text-[var(--color-text)]"
              >
                جزئیات ثبت حال
              </h2>

              <button
                type="button"
                onClick={closeDetails}
                disabled={detailLoading}
                className="
                  flex items-center justify-center w-10 h-10
                  text-xl text-gray-500 rounded-full
                  transition-colors hover:bg-gray-100 hover:text-gray-800
                  disabled:cursor-not-allowed disabled:opacity-50
                "
                aria-label="بستن پنجره"
              >
                ✕
              </button>
            </div>

            <div className="p-6">
              {detailLoading && (
                <div className="py-12 text-center">
                  <span className="text-4xl animate-pulse">⏳</span>
                  <p className="mt-4 text-[var(--color-text-light)]">
                    در حال دریافت جزئیات...
                  </p>
                </div>
              )}

              {!detailLoading && detailError && (
                <div className="py-8 text-center">
                  <span className="text-5xl">⚠️</span>

                  <p className="mt-4 font-bold text-red-600">
                    {detailError}
                  </p>

                  <button
                    type="button"
                    onClick={closeDetails}
                    className="
                      px-5 py-2 mt-5 text-white
                      bg-red-500 rounded-xl hover:bg-red-600
                    "
                  >
                    بستن
                  </button>
                </div>
              )}

              {!detailLoading && selectedEntry && (
                <MoodDetail entry={selectedEntry} />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function MoodDetail({ entry }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 p-5 bg-blue-50 rounded-2xl">
        <span
          className="text-5xl"
          role="img"
          aria-label={entry.mood_display || 'وضعیت حال'}
        >
          {MOOD_EMOJIS[entry.mood_score] || '😐'}
        </span>

        <div>
          <p className="text-xl font-bold text-[var(--color-text)]">
            {entry.mood_display}
          </p>

          <p className="mt-1 text-[var(--color-text-light)]">
            {toJalali(entry.date, entry.time)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DetailBox
          icon="😴"
          title="کیفیت خواب"
          value={entry.sleep_display || EMPTY_TEXT}
        />

        <DetailBox
          icon="⚡"
          title="سطح انرژی"
          value={entry.energy_display || EMPTY_TEXT}
        />

        <DetailBox
          icon="🧘"
          title="سطح اضطراب"
          value={entry.anxiety_display || EMPTY_TEXT}
        />
      </div>

      <section>
        <h3 className="mb-3 font-bold text-[var(--color-text)]">
          فعالیت‌ها
        </h3>

        {entry.activities?.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {entry.activities.map(activity => (
              <span
                key={activity.id}
                className="
                  inline-flex items-center gap-2
                  px-4 py-2 text-sm
                  bg-green-50 text-green-700 rounded-full
                "
              >
                <span>{activity.icon || '✅'}</span>
                <span>{activity.name}</span>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-[var(--color-text-light)]">
            فعالیتی ثبت نشده است.
          </p>
        )}
      </section>

      <section>
        <h3 className="mb-3 font-bold text-[var(--color-text)]">
          یادداشت
        </h3>

        <p className="p-4 leading-8 whitespace-pre-wrap bg-gray-50 rounded-2xl text-[var(--color-text)]">
          {entry.note?.trim() || 'یادداشتی ثبت نشده است.'}
        </p>
      </section>
    </div>
  )
}

function DetailBox({ icon, title, value }) {
  return (
    <div className="p-4 text-center border border-gray-100 rounded-2xl bg-gray-50">
      <span className="text-3xl" aria-hidden="true">
        {icon}
      </span>

      <p className="mt-2 text-sm text-[var(--color-text-light)]">
        {title}
      </p>

      <p className="mt-1 font-bold text-[var(--color-text)]">
        {value}
      </p>
    </div>
  )
}
