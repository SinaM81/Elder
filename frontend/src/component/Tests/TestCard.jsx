import { MdOutlinePsychology } from 'react-icons/md'
import { testIcons } from '../../utils/testIcons'

const TestCard = ({ test, onStart }) => {
  const IconComponent = testIcons[test?.icon] || MdOutlinePsychology

  const isGdsTest =
    test?.slug === 'gds' ||
    test?.title?.toLowerCase?.().includes('gds') ||
    test?.title?.includes('افسردگی سالمندان')

  const gdsCardContent = {
    badge: 'قابل انجام',
    headline: 'آیا افسردگی بخشی طبیعی از سالمندی است؟ قطعاً خیر.',
    intro:
      'افسردگی در سالمندی یک موضوع قابل شناسایی و قابل پیگیری است؛ نه بخشی اجتناب‌ناپذیر از افزایش سن. این آزمون کمک می‌کند حال‌وهوای روحی خود یا عزیز سالمندتان را بهتر بشناسید.',
    about:
      'آزمون GDS یا مقیاس افسردگی سالمندان، یکی از شناخته‌شده‌ترین ابزارهای غربالگری وضعیت روحی سالمندان است. این پرسشنامه بیشتر بر احساسات، امید، رضایت از زندگی و نشاط تمرکز دارد.',
    benefits:
      'با پاسخ به چند سؤال ساده، می‌توانید دید روشن‌تری از وضعیت روحی فعلی به دست آورید و در صورت نیاز، برای پیگیری تخصصی زودتر اقدام کنید.',
    guide:
      'این آزمون شامل ۱۵ سؤال ساده با پاسخ «بله» یا «خیر» است. لطفاً پاسخ‌ها را بر اساس احساسات و وضعیت روحی یک هفته اخیر انتخاب کنید.',
    note: 'این تست جایگزین تشخیص روان‌پزشک یا روان‌شناس نیست، اما می‌تواند یک قدم مهم برای آگاهی، مراقبت و پیگیری به‌موقع باشد.',
  }

  const questionCount = test?.questions_count ?? test?.total_questions ?? 15
  const duration = test?.duration_minutes ?? 4

  return (
    <article className="w-full overflow-hidden rounded-[32px] border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:shadow-md">
      <div className="p-6 md:p-8 lg:p-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-12">
          {/* Icon Section */}
          <div className="flex shrink-0 justify-center lg:justify-start">
            <div className="flex h-24 w-24 items-center justify-center rounded-[28px] bg-blue-100 text-blue-500 md:h-32 md:w-32">
              <IconComponent className="text-5xl md:text-7xl" />
            </div>
          </div>

          {/* Content Section */}
          <div className="min-w-0 flex-1">
            {/* Badges */}
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-600">
                {isGdsTest ? gdsCardContent.badge : 'قابل انجام'}
              </span>

              {test?.category && (
                <span className="inline-flex items-center rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600">
                  {test.category}
                </span>
              )}
            </div>

            {/* Title */}
            <h2 className="mb-5 text-2xl font-extrabold leading-relaxed text-gray-800 md:text-3xl">
              {test?.title}
            </h2>

            {/* GDS Special Content */}
            {isGdsTest ? (
              <div className="mb-8 space-y-5">
                <div className="rounded-3xl border border-blue-100 bg-blue-50/70 p-5 md:p-6">
                  <h3 className="text-lg font-extrabold leading-8 text-blue-950 md:text-xl">
                    {gdsCardContent.headline}
                  </h3>

                  <p className="mt-3 text-sm leading-8 text-blue-900 md:text-base md:leading-9">
                    {gdsCardContent.intro}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-3 flex items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-50 text-lg">
                        ✅
                      </span>
                      <h3 className="font-bold text-gray-800">درباره آزمون</h3>
                    </div>

                    <p className="text-sm leading-8 text-gray-500 md:text-base">
                      {gdsCardContent.about}
                    </p>
                  </div>

                  <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="mb-3 flex items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-50 text-lg">
                        💡
                      </span>
                      <h3 className="font-bold text-gray-800">چرا این تست مهم است؟</h3>
                    </div>

                    <p className="text-sm leading-8 text-gray-500 md:text-base">
                      {gdsCardContent.benefits}
                    </p>
                  </div>
                </div>

                <div className="rounded-3xl border border-gray-100 bg-gray-50 p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-100 text-lg">
                      📝
                    </span>
                    <h3 className="font-bold text-gray-800">راهنمای انجام تست</h3>
                  </div>

                  <p className="text-sm leading-8 text-gray-600 md:text-base">
                    {gdsCardContent.guide}
                  </p>
                </div>

                <div className="rounded-3xl border border-amber-100 bg-amber-50/80 p-5">
                  <div className="flex items-start gap-3">
                    <span className="mt-1 text-xl">⚠️</span>
                    <p className="text-sm leading-8 text-amber-900 md:text-base">
                      {gdsCardContent.note}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {test?.description && (
                  <p className="mb-8 text-base leading-9 text-gray-500 md:text-lg">
                    {test.description}
                  </p>
                )}

                {test?.long_description && (
                  <div className="mb-8 rounded-2xl border border-blue-100 bg-blue-50/50 p-5">
                    <h3 className="mb-3 font-bold text-gray-700">درباره این آزمون</h3>
                    <p className="leading-8 text-gray-500">{test.long_description}</p>
                  </div>
                )}
              </>
            )}

            {/* Meta Data */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-5">
                <div className="mb-2 text-sm text-gray-400">تعداد سوالات</div>
                <div className="text-lg font-bold text-gray-700">{questionCount} سوال</div>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-5">
                <div className="mb-2 text-sm text-gray-400">زمان تقریبی</div>
                <div className="text-lg font-bold text-gray-700">حدود {duration} دقیقه</div>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-5">
                <div className="mb-2 text-sm text-gray-400">نوع آزمون</div>
                <div className="text-lg font-bold text-gray-700">بله / خیر</div>
              </div>
            </div>

            {/* CTA */}
            <button
              type="button"
              onClick={() => onStart?.(test)}
              className="w-full rounded-2xl bg-blue-500 px-8 py-4 text-base font-bold text-white shadow-sm transition-all duration-300 hover:bg-blue-600 hover:shadow-md md:min-w-[260px] md:w-auto"
            >
              شروع تست
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

export default TestCard
