import { useLocation, useNavigate, useParams } from 'react-router-dom'

function TestResult() {
  const { resultId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()

  const result = location.state?.result
  const test = location.state?.test

  /*
   * بعضی APIها اطلاعات را مستقیماً برمی‌گردانند
   * و بعضی داخل فیلد result قرار می‌دهند.
   */
  const resultData = result?.result && typeof result.result === 'object' ? result.result : result

  /* حالت باز شدن مستقیم صفحه یا refresh */
  if (!result) {
    return (
      <main
        dir="rtl"
        className="
          flex min-h-screen items-center justify-center
          bg-gradient-to-br from-slate-50 via-blue-50 to-sky-100
          px-4 py-10
        "
      >
        <section
          className="
            w-full max-w-xl overflow-hidden rounded-3xl
            border border-slate-200 bg-white p-6
            text-center shadow-2xl shadow-slate-300/40
            sm:p-10
          "
        >
          <div
            className="
              mx-auto mb-6 flex h-20 w-20 items-center justify-center
              rounded-full bg-amber-100 text-4xl font-black text-amber-600
              ring-8 ring-amber-50
            "
          >
            !
          </div>

          <h1 className="mb-4 text-2xl font-black text-slate-800 sm:text-3xl">
            نتیجه تست در دسترس نیست
          </h1>

          <p className="leading-9 text-slate-600">
            ممکن است صفحه را مستقیماً باز کرده باشید، صفحه را تازه‌سازی کرده باشید یا اطلاعات نتیجه
            از دست رفته باشد.
          </p>

          <div
            className="
              mt-6 rounded-2xl border border-slate-200
              bg-slate-50 px-5 py-4
            "
          >
            <span className="text-slate-500">شناسه نتیجه:</span>

            <strong className="mr-2 font-black text-slate-800">{resultId}</strong>
          </div>

          <button
            type="button"
            onClick={() => navigate('/tests')}
            className="
              mt-8 inline-flex min-h-12 w-full items-center justify-center
              gap-2 rounded-2xl bg-blue-600 px-6 py-3
              text-lg font-bold text-white
              shadow-lg shadow-blue-600/20
              transition duration-200
              hover:-translate-y-0.5 hover:bg-blue-700
              focus-visible:outline-none focus-visible:ring-4
              focus-visible:ring-blue-300
              sm:w-auto
            "
          >
            <ArrowRightIcon />
            بازگشت به تست‌ها
          </button>
        </section>
      </main>
    )
  }

  const score =
    resultData?.score ?? resultData?.total_score ?? result?.score ?? result?.total_score ?? '—'

  const interpretation =
    resultData?.interpretation ??
    resultData?.level ??
    result?.interpretation ??
    result?.level ??
    null

  /*
   * interpretation ممکن است object یا string باشد.
   */
  const interpretationTitle =
    typeof interpretation === 'object' && interpretation !== null
      ? interpretation.title || interpretation.severity
      : interpretation

  const severity =
    typeof interpretation === 'object' && interpretation !== null ? interpretation.severity : null

  const interpretationDescription =
    typeof interpretation === 'object' && interpretation !== null
      ? interpretation.description
      : null

  const recommendation =
    resultData?.recommendation ??
    result?.recommendation ??
    (typeof interpretation === 'object' && interpretation !== null
      ? interpretation.recommendation
      : null)

  const minScore =
    typeof interpretation === 'object' && interpretation !== null ? interpretation.min_score : null

  const maxScore =
    typeof interpretation === 'object' && interpretation !== null ? interpretation.max_score : null

  const testTitle =
    test?.title ??
    resultData?.test_title ??
    resultData?.test?.title ??
    result?.test_title ??
    'نتیجه آزمون'

  /*
   * این رنگ از بک‌اند می‌آید؛ بنابراین برای آن از style استفاده می‌کنیم.
   * کلاس‌های پویا مثل bg-[${color}] توسط Tailwind تولید نمی‌شوند.
   */
  const resultColor =
    typeof interpretation === 'object' && interpretation !== null && interpretation.color
      ? interpretation.color
      : '#27ae60'

  const hasScoreRange =
    minScore !== null && minScore !== undefined && maxScore !== null && maxScore !== undefined

  return (
    <main
      dir="rtl"
      className="
        min-h-screen
        bg-gradient-to-br from-slate-50 via-blue-50 to-sky-100
        px-3 py-8 sm:px-6 sm:py-12 lg:px-8
      "
    >
      <section
        className="
          relative mx-auto w-full max-w-5xl overflow-hidden
          rounded-3xl border border-white/80 bg-white
          shadow-2xl shadow-slate-300/40
        "
      >
        {/* خط رنگی بالای کارت */}
        <div className="h-2 w-full" style={{ backgroundColor: resultColor }} />

        <div className="p-5 sm:p-8 lg:p-10">
          {/* سربرگ نتیجه */}
          <header
            className="
              flex flex-col gap-6 border-b border-slate-200 pb-8
              md:flex-row md:items-start md:justify-between
            "
          >
            <div className="flex items-start gap-4">
              <div
                className="
                  flex h-16 w-16 shrink-0 items-center justify-center
                  rounded-2xl text-white shadow-lg
                  ring-4 ring-slate-100
                "
                style={{ backgroundColor: resultColor }}
              >
                <CheckIcon />
              </div>

              <div>
                <span
                  className="
                    mb-2 block text-base font-bold
                    tracking-wide text-slate-500
                  "
                >
                  نتیجه تست
                </span>

                <h1
                  className="
                    max-w-3xl text-xl font-black leading-9
                    text-slate-900 sm:text-2xl lg:text-3xl
                  "
                >
                  {testTitle}
                </h1>
              </div>
            </div>

            {interpretationTitle && (
              <div
                className="
                  inline-flex w-fit items-center gap-2
                  rounded-full border-2 bg-emerald-50
                  px-5 py-2.5 text-base font-black
                "
                style={{
                  color: resultColor,
                  borderColor: resultColor,
                }}
              >
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: resultColor }} />

                {interpretationTitle}
              </div>
            )}
          </header>

          {/* بخش اصلی امتیاز */}
          <section
            className="
              my-8 grid items-center gap-8
              rounded-3xl border border-blue-100
              bg-gradient-to-l from-blue-50 to-slate-50
              p-5 sm:p-8
              md:grid-cols-[180px_1fr]
            "
          >
            <div
              className="
                mx-auto flex h-40 w-40 flex-col
                items-center justify-center rounded-full
                border-8 border-white bg-white
                shadow-xl shadow-slate-300/50
                ring-8 ring-blue-100
              "
            >
              <strong className="text-5xl font-black text-slate-900">{score}</strong>

              <span className="mt-2 text-base font-bold text-slate-500">امتیاز شما</span>
            </div>

            <div className="text-center md:text-right">
              <div className="mb-3 flex items-center justify-center gap-2 md:justify-start">
                <ChartIcon />

                <h2 className="text-xl font-black text-slate-900 sm:text-2xl">خلاصه نتیجه آزمون</h2>
              </div>

              <p className="leading-9 text-slate-600">
                پاسخ‌های شما با موفقیت ثبت و ارزیابی شدند. امتیاز به‌دست‌آمده براساس بازه‌های
                تعریف‌شده برای این آزمون تحلیل شده است.
              </p>

              {hasScoreRange && (
                <div
                  className="
                    mt-5 inline-flex items-center gap-2
                    rounded-xl border border-blue-200
                    bg-white px-4 py-2
                    font-bold text-blue-700 shadow-sm
                  "
                >
                  <span>بازه این سطح:</span>

                  <strong>
                    {minScore} تا {maxScore}
                  </strong>
                </div>
              )}
            </div>
          </section>

          {/* جزئیات نتیجه */}
          <section>
            <h2
              className="
                mb-5 flex items-center gap-3
                text-xl font-black text-slate-900
              "
            >
              <span className="h-7 w-1.5 rounded-full bg-blue-600" />
              جزئیات نتیجه
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <ResultItem label="شناسه نتیجه" value={resultId} icon={<HashIcon />} />

              <ResultItem label="امتیاز کسب‌شده" value={score} icon={<StarIcon />} />

              {interpretationTitle && (
                <ResultItem
                  label="سطح و تفسیر"
                  value={interpretationTitle}
                  icon={<ActivityIcon />}
                  wide
                />
              )}

              {severity && severity !== interpretationTitle && (
                <ResultItem label="شدت" value={severity} icon={<ActivityIcon />} />
              )}

              {hasScoreRange && (
                <ResultItem
                  label="بازه امتیاز"
                  value={`${minScore} تا ${maxScore}`}
                  icon={<RangeIcon />}
                />
              )}
            </div>
          </section>

          {/* توضیح نتیجه */}
          {interpretationDescription && (
            <section
              className="
                mt-7 rounded-3xl border border-blue-200
                bg-blue-50/70 p-5 sm:p-7
              "
            >
              <div className="mb-3 flex items-center gap-3">
                <div
                  className="
                    flex h-11 w-11 items-center justify-center
                    rounded-xl bg-blue-600 text-white
                    shadow-md shadow-blue-600/20
                  "
                >
                  <InfoIcon />
                </div>

                <h2 className="text-xl font-black text-slate-900">توضیح نتیجه</h2>
              </div>

              <p className="leading-9 text-slate-700">{interpretationDescription}</p>
            </section>
          )}

          {/* پیشنهاد */}
          {recommendation && (
            <section
              className="
                mt-5 rounded-3xl border border-emerald-200
                bg-emerald-50/80 p-5 sm:p-7
              "
            >
              <div className="mb-3 flex items-center gap-3">
                <div
                  className="
                    flex h-11 w-11 items-center justify-center
                    rounded-xl bg-emerald-600 text-white
                    shadow-md shadow-emerald-600/20
                  "
                >
                  <LightbulbIcon />
                </div>

                <h2 className="text-xl font-black text-slate-900">پیشنهاد و راهنمایی</h2>
              </div>

              <p className="leading-9 text-slate-700">{recommendation}</p>
            </section>
          )}

          {/* هشدار پزشکی */}
          <div
            className="
              mt-6 flex items-start gap-3
              rounded-2xl border border-amber-200
              bg-amber-50 p-4 text-amber-900
            "
          >
            <div className="mt-1 shrink-0 text-amber-600">
              <WarningIcon />
            </div>

            <p className="text-base leading-8">
              نتیجه این آزمون صرفاً برای غربالگری اولیه است و جایگزین تشخیص پزشک یا روان‌شناس متخصص
              نیست.
            </p>
          </div>

          {/* دکمه‌ها */}
          <footer
            className="
              mt-8 flex flex-col-reverse gap-3
              border-t border-slate-200 pt-7
              sm:flex-row sm:justify-end
            "
          >
            <button
              type="button"
              onClick={() => navigate('/tests')}
              className="
                inline-flex min-h-12 items-center justify-center gap-2
                rounded-2xl border-2 border-blue-600
                bg-white px-6 py-3 text-lg font-bold text-blue-600
                transition duration-200
                hover:-translate-y-0.5 hover:bg-blue-50
                focus-visible:outline-none focus-visible:ring-4
                focus-visible:ring-blue-200
              "
            >
              <ListIcon />
              مشاهده همه تست‌ها
            </button>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="
                inline-flex min-h-12 items-center justify-center gap-2
                rounded-2xl bg-blue-600 px-6 py-3
                text-lg font-bold text-white
                shadow-lg shadow-blue-600/20
                transition duration-200
                hover:-translate-y-0.5 hover:bg-blue-700
                focus-visible:outline-none focus-visible:ring-4
                focus-visible:ring-blue-300
              "
            >
              <ArrowRightIcon />
              بازگشت
            </button>
          </footer>
        </div>
      </section>
    </main>
  )
}

/* کارت جزئیات */
function ResultItem({ label, value, icon, wide = false }) {
  return (
    <article
      className={`
        rounded-2xl border border-slate-200
        bg-white p-5 shadow-sm
        transition duration-200
        hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md
        ${wide ? 'sm:col-span-2' : ''}
      `}
    >
      <div className="mb-3 flex items-center gap-2 text-slate-500">
        <span className="text-blue-600">{icon}</span>
        <span className="font-bold">{label}</span>
      </div>

      <strong className="block text-lg font-black leading-8 text-slate-900">
        {value ?? 'نامشخص'}
      </strong>
    </article>
  )
}

/* آیکون‌ها بدون نیاز به نصب کتابخانه */
function CheckIcon() {
  return (
    <svg className="h-9 w-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
    </svg>
  )
}

function ArrowRightIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m0 0 6-6m-6 6 6 6" />
    </svg>
  )
}

function ChartIcon() {
  return (
    <svg
      className="h-7 w-7 text-blue-600"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 19V9m6 10V5m6 14v-7m4 7H2" />
    </svg>
  )
}

function HashIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" d="M10 3 8 21M16 3l-2 18M4 9h16M3 15h16" />
    </svg>
  )
}

function StarIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"
      />
    </svg>
  )
}

function ActivityIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h4l2-7 4 14 2-7h6" />
    </svg>
  )
}

function RangeIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 12h14M5 12l3-3m-3 3 3 3m11-3-3-3m3 3-3 3"
      />
    </svg>
  )
}

function InfoIcon() {
  return (
    <svg
      className="h-6 w-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" d="M12 11v6M12 7h.01" />
    </svg>
  )
}

function LightbulbIcon() {
  return (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 18h6m-5 3h4m3-8a7 7 0 1 0-10 0c1.2.9 2 2.1 2 3h6c0-.9.8-2.1 2-3Z"
      />
    </svg>
  )
}

function WarningIcon() {
  return (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3 2.5 20h19L12 3Z" />
      <path strokeLinecap="round" d="M12 9v5m0 3h.01" />
    </svg>
  )
}

function ListIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />
    </svg>
  )
}

export default TestResult
