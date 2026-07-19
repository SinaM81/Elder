import { useEffect, useState } from 'react'
import TestCard from '../component/Tests/TestCard'
import { getTests } from '../Services/testsApi'
import { useNavigate } from 'react-router-dom'

export default function Tests() {
  const [tests, setTests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const navigate = useNavigate()

  const handleStartTest = test => {
    navigate(`/tests/${test.slug}`)
  }

  useEffect(() => {
    const controller = new AbortController()

    async function loadTests() {
      setLoading(true)
      setError('')

      try {
        const data = await getTests({
          signal: controller.signal,
        })

        setTests(data)
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'دریافت فهرست تست‌ها با مشکل مواجه شد.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadTests()

    return () => {
      controller.abort()
    }
  }, [retryCount])

  const retry = () => {
    setRetryCount(previous => previous + 1)
  }

  return (
    <div dir="rtl" className="min-h-full bg-[var(--color-background)]">
      <section className="border-b border-[var(--color-border)] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <span className="mb-4 inline-flex rounded-full bg-[var(--color-primary-light)] px-4 py-2 text-sm font-bold text-[var(--color-primary)] sm:text-base">
              ارزیابی سلامت روان
            </span>

            <h1 className="text-3xl font-bold leading-tight text-[var(--color-text)] sm:text-4xl lg:text-5xl">
              تست‌های روان‌شناسی
            </h1>

            <p className="mt-5 text-base leading-8 text-[var(--color-text-light)] sm:text-lg sm:leading-9">
              با پاسخ‌دادن صادقانه به چند سوال ساده، شناخت بهتری از وضعیت روحی خود پیدا کنید.
            </p>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="mb-7 flex flex-col gap-2 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[var(--color-text)] sm:text-3xl">
              تست‌های در دسترس
            </h2>

            <p className="mt-2 text-sm leading-7 text-[var(--color-text-light)] sm:text-base">
              برای مشاهده سوال‌ها و شروع ارزیابی، تست زیر را انتخاب کنید.
            </p>
          </div>

          {!loading && !error && tests.length > 0 && (
            <p className="text-sm text-[var(--color-text-light)] sm:text-base">
              {new Intl.NumberFormat('fa-IR').format(tests.length)} تست
            </p>
          )}
        </div>

        {loading && <TestsLoading single />}

        {!loading && error && <TestsError message={error} onRetry={retry} />}

        {!loading && !error && tests.length === 0 && <EmptyTests />}

        {!loading && !error && tests.length > 0 && (
          <div
            className={
              tests.length === 1
                ? 'w-full'
                : 'grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3'
            }
          >
            {tests.map(test => (
              <TestCard
                key={test.id ?? test.slug}
                test={test}
                onStart={handleStartTest}
                fullWidth={tests.length === 1}
              />
            ))}
          </div>
        )}

        <aside className="mt-10 rounded-3xl border border-blue-100 bg-blue-50 p-5 sm:mt-12 sm:p-7">
          <div className="flex items-start gap-4">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm"
              aria-hidden="true"
            >
              ℹ️
            </span>

            <div>
              <h2 className="text-lg font-bold text-blue-950 sm:text-xl">نکته مهم</h2>

              <p className="mt-2 text-sm leading-7 text-blue-900 sm:text-base sm:leading-8">
                نتیجه این آزمون‌ها صرفاً برای ارزیابی اولیه است و جایگزین تشخیص پزشک، روان‌شناس یا
                مشاور متخصص نیست.
              </p>
            </div>
          </div>
        </aside>
      </main>
    </div>
  )
}

function TestsLoading() {
  return (
    <div
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
      aria-label="در حال دریافت تست‌ها"
      aria-live="polite"
    >
      {[1, 2, 3].map(item => (
        <div
          key={item}
          className="animate-pulse rounded-3xl border border-[var(--color-border)] bg-white p-5 sm:p-6"
        >
          <div className="mb-6 h-14 w-14 rounded-2xl bg-gray-200" />
          <div className="mb-4 h-7 w-3/4 rounded-lg bg-gray-200" />
          <div className="mb-2 h-4 w-full rounded bg-gray-100" />
          <div className="mb-7 h-4 w-2/3 rounded bg-gray-100" />
          <div className="mb-5 h-14 rounded-xl bg-gray-100" />
          <div className="h-12 rounded-2xl bg-gray-200" />
        </div>
      ))}
    </div>
  )
}

function TestsError({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-3xl border border-red-200 bg-red-50 px-5 py-10 text-center sm:px-8"
    >
      <div className="mb-4 text-4xl" aria-hidden="true">
        ⚠️
      </div>

      <h2 className="text-xl font-bold text-red-900 sm:text-2xl">دریافت تست‌ها انجام نشد</h2>

      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-red-800 sm:text-base">{message}</p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-6 min-h-12 rounded-2xl bg-red-700 px-6 py-3 font-bold text-white transition hover:bg-red-800 focus:outline-none focus:ring-4 focus:ring-red-200"
      >
        تلاش دوباره
      </button>
    </div>
  )
}

function EmptyTests() {
  return (
    <div className="rounded-3xl border border-dashed border-[var(--color-border)] bg-white px-5 py-12 text-center sm:px-8">
      <div className="mb-4 text-5xl" aria-hidden="true">
        📋
      </div>

      <h2 className="text-xl font-bold text-[var(--color-text)] sm:text-2xl">
        هنوز تستی منتشر نشده است
      </h2>

      <p className="mt-3 text-sm leading-7 text-[var(--color-text-light)] sm:text-base">
        پس از فعال‌شدن تست‌ها، می‌توانید آن‌ها را در این صفحه مشاهده کنید.
      </p>
    </div>
  )
}
