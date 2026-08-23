import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  BrainCircuit,
  ClipboardList,
  Info,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'

import TestCard from '../component/Tests/TestCard'
import { getTests } from '../Services/testsApi'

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

        if (!controller.signal.aborted) {
          setTests(Array.isArray(data) ? data : (data?.results ?? []))
        }
      } catch (requestError) {
        if (
          requestError.name !== 'AbortError' &&
          requestError.code !== 'ERR_CANCELED' &&
          !controller.signal.aborted
        ) {
          setError(requestError.message || 'دریافت فهرست تست‌ها با مشکل مواجه شد.')
          setTests([])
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
      {/* سربرگ صفحه */}
      <section className="relative overflow-hidden border-b border-[var(--color-border)] bg-white">
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-100/50 blur-3xl"
          aria-hidden="true"
        />

        <div
          className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full bg-emerald-100/50 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <span
              className="
                mb-5 inline-flex items-center gap-2 rounded-full
                bg-[var(--color-primary-light)] px-4 py-2
                text-sm font-bold text-[var(--color-primary)]
                sm:text-base
              "
            >
              <BrainCircuit className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
              ارزیابی سلامت روان
            </span>

            <h1 className="text-3xl font-bold leading-tight text-[var(--color-text)] sm:text-4xl lg:text-5xl">
              تست‌های روان‌شناسی
            </h1>

            <p className="mt-5 text-base leading-8 text-[var(--color-text-light)] sm:text-lg sm:leading-9">
              با پاسخ‌دادن صادقانه به چند سؤال ساده، شناخت بهتری از وضعیت روحی خود پیدا کنید.
            </p>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* عنوان فهرست */}
        <div className="mb-7 flex flex-col gap-3 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="flex items-center gap-3 text-2xl font-bold text-[var(--color-text)] sm:text-3xl">
              <span
                className="
                  flex h-11 w-11 shrink-0 items-center justify-center
                  rounded-xl bg-emerald-50 text-emerald-600
                "
                aria-hidden="true"
              >
                <ClipboardList className="h-6 w-6" strokeWidth={2.2} />
              </span>
              تست‌های در دسترس
            </h2>

            <p className="mt-3 text-sm leading-7 text-[var(--color-text-light)] sm:text-base">
              برای مشاهده سؤال‌ها و شروع ارزیابی، تست موردنظر را انتخاب کنید.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/tests/results"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700 hover:bg-blue-100 sm:text-base"
            >
              مشاهده نتایج من
            </Link>
            {!loading && !error && tests.length > 0 && (
              <span
                className="
                  inline-flex w-fit items-center gap-2 rounded-full
                  border border-[var(--color-border)] bg-white
                  px-3 py-1.5 text-sm font-medium
                  text-[var(--color-text-light)] sm:text-base
                "
              >
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
                {new Intl.NumberFormat('fa-IR').format(tests.length)} تست
              </span>
            )}
          </div>
        </div>

        {/* وضعیت بارگذاری */}
        {loading && <TestsLoading />}

        {/* وضعیت خطا */}
        {!loading && error && <TestsError message={error} onRetry={retry} />}

        {/* وضعیت خالی */}
        {!loading && !error && tests.length === 0 && <EmptyTests />}

        {/* فهرست تست‌ها */}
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

        {/* هشدار پزشکی */}
        <aside
          className="
            mt-10 rounded-3xl border border-blue-100
            bg-gradient-to-l from-blue-50 to-sky-50
            p-5 sm:mt-12 sm:p-7
          "
        >
          <div className="flex items-start gap-4">
            <span
              className="
                flex h-12 w-12 shrink-0 items-center justify-center
                rounded-2xl bg-white text-blue-600 shadow-sm
                ring-1 ring-blue-100
              "
              aria-hidden="true"
            >
              <Info className="h-6 w-6" strokeWidth={2.2} />
            </span>

            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-blue-950 sm:text-xl">
                نکته مهم
                <ShieldCheck
                  className="h-5 w-5 text-blue-600"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </h2>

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
      aria-busy="true"
    >
      {[1, 2, 3].map(item => (
        <div
          key={item}
          className="
            animate-pulse rounded-3xl
            border border-[var(--color-border)]
            bg-white p-5 shadow-sm sm:p-6
          "
        >
          <div className="mb-6 h-14 w-14 rounded-2xl bg-gray-200" />

          <div className="mb-4 h-7 w-3/4 rounded-lg bg-gray-200" />

          <div className="mb-2 h-4 w-full rounded bg-gray-100" />

          <div className="mb-7 h-4 w-2/3 rounded bg-gray-100" />

          <div className="mb-5 h-14 rounded-xl bg-gray-100" />

          <div className="h-12 rounded-2xl bg-gray-200" />
        </div>
      ))}

      <span className="sr-only">در حال بارگذاری فهرست تست‌ها...</span>
    </div>
  )
}

function TestsError({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="
        rounded-3xl border border-red-200
        bg-gradient-to-b from-red-50 to-white
        px-5 py-10 text-center shadow-sm sm:px-8 sm:py-12
      "
    >
      <span
        className="
          mx-auto flex h-16 w-16 items-center justify-center
          rounded-2xl bg-red-100 text-red-600
        "
        aria-hidden="true"
      >
        <AlertTriangle className="h-8 w-8" strokeWidth={2.2} />
      </span>

      <h2 className="mt-5 text-xl font-bold text-red-900 sm:text-2xl">دریافت تست‌ها انجام نشد</h2>

      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-red-800 sm:text-base">{message}</p>

      <button
        type="button"
        onClick={onRetry}
        className="
          mt-6 inline-flex min-h-12 items-center justify-center gap-2
          rounded-2xl bg-red-700 px-6 py-3
          font-bold text-white
          transition-all duration-200
          hover:bg-red-800 active:scale-[0.98]
          focus:outline-none focus:ring-4 focus:ring-red-200
        "
      >
        <RefreshCw className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
        تلاش دوباره
      </button>
    </div>
  )
}

function EmptyTests() {
  return (
    <div
      className="
        rounded-3xl border border-dashed
        border-[var(--color-border)]
        bg-white px-5 py-12 text-center
        shadow-sm sm:px-8 sm:py-14
      "
    >
      <span
        className="
          mx-auto flex h-20 w-20 items-center justify-center
          rounded-3xl bg-slate-100 text-slate-500
        "
        aria-hidden="true"
      >
        <ClipboardList className="h-10 w-10" strokeWidth={1.8} />
      </span>

      <h2 className="mt-5 text-xl font-bold text-[var(--color-text)] sm:text-2xl">
        هنوز تستی منتشر نشده است
      </h2>

      <p className="mt-3 text-sm leading-7 text-[var(--color-text-light)] sm:text-base">
        پس از فعال‌شدن تست‌ها، می‌توانید آن‌ها را در این صفحه مشاهده کنید.
      </p>
    </div>
  )
}
