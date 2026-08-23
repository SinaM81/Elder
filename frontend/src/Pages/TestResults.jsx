import { useEffect, useState } from 'react'
import { ClipboardList, Eye, Loader2, RefreshCw } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { getTestResults } from '../Services/testsApi'

export default function TestResults() {
  const navigate = useNavigate()
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadResults = async () => {
    setLoading(true)
    setError('')

    try {
      setResults(await getTestResults())
    } catch (requestError) {
      setError(requestError.message || 'دریافت نتایج تست‌ها انجام نشد.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadResults()
  }, [])

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 sm:py-12">
      <section className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <ClipboardList className="h-6 w-6" />
              </span>
              <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">
                نتایج تست‌های من
              </h1>
            </div>
            <p className="mt-3 text-sm leading-7 text-slate-500">
              نتیجه ارزیابی‌هایی که تاکنون انجام داده‌اید در این صفحه نگهداری می‌شود.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/tests')}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white hover:bg-blue-700"
          >
            انجام تست جدید
          </button>
        </header>

        {loading && (
          <div className="flex min-h-48 items-center justify-center rounded-3xl bg-white shadow-sm">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-3xl border border-red-100 bg-white p-8 text-center shadow-sm">
            <p className="text-red-700">{error}</p>
            <button
              type="button"
              onClick={loadResults}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 font-bold text-white"
            >
              <RefreshCw className="h-4 w-4" />
              تلاش دوباره
            </button>
          </div>
        )}

        {!loading && !error && results.length === 0 && (
          <div className="rounded-3xl bg-white p-10 text-center shadow-sm">
            <ClipboardList className="mx-auto h-12 w-12 text-slate-300" />
            <h2 className="mt-4 text-xl font-bold text-slate-800">هنوز نتیجه‌ای ثبت نشده است</h2>
            <p className="mt-2 text-sm text-slate-500">با انجام اولین تست، نتیجه آن اینجا نمایش داده می‌شود.</p>
          </div>
        )}

        {!loading && !error && results.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {results.map(result => (
              <article
                key={result.id}
                className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-black text-slate-900">
                      {result.test_title || 'تست روان‌شناسی'}
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      {formatDate(result.completed_at)}
                    </p>
                  </div>
                  <span
                    className="rounded-full px-3 py-1 text-xs font-bold"
                    style={{
                      color: result.color || '#2563eb',
                      backgroundColor: `${result.color || '#2563eb'}18`,
                    }}
                  >
                    {result.interpretation_title || result.severity || 'ارزیابی شده'}
                  </span>
                </div>

                <div className="mt-5 flex items-end justify-between">
                  <div>
                    <span className="text-xs text-slate-500">امتیاز</span>
                    <strong className="mt-1 block text-3xl font-black text-blue-700">
                      {result.total_score}
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/tests/results/${result.id}`, {
                        state: {
                          result: {
                            ...result,
                            score: result.total_score,
                            interpretation: {
                              title: result.interpretation_title,
                              severity: result.severity,
                              color: result.color,
                            },
                          },
                          test: { title: result.test_title },
                        },
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-xl border border-blue-200 px-4 py-2.5 text-sm font-bold text-blue-700 hover:bg-blue-50"
                  >
                    <Eye className="h-4 w-4" />
                    مشاهده جزئیات
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

function formatDate(value) {
  if (!value) return 'تاریخ نامشخص'
  return new Intl.DateTimeFormat('fa-IR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}
