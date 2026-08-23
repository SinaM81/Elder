import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowLeft,
  Brain,
  ClipboardCheck,
  Gamepad2,
  Leaf,
  Lightbulb,
  TriangleAlert,
} from 'lucide-react'
import authService from '../Services/authservice'
import TodayActivitiesCard from '../component/TodayActivitiesCard'
// ایمپورت کردن کامپوننت جدید

const FEATURE_CARDS = [
  {
    title: 'ثبت حال روزانه',
    description:
      'حال‌وهوای امروز، احساسات و نشانه‌های جسمی خود را ثبت کنید و تغییرات تندرستی‌تان را بهتر بشناسید.',
    to: '/mood',
    action: 'ثبت وضعیت',
    Icon: Activity,
    iconBg: 'bg-pink-50',
    iconColor: 'text-pink-600',
    actionClass: 'bg-pink-50 hover:bg-pink-100 text-pink-700',
  },
  {
    title: 'تست (GDS)',
    description:
      'با پاسخ به چند پرسش کوتاه، وضعیت روحی خود را بهتر ارزیابی کنید و دید روشن‌تری از حال این روزهایتان داشته باشید.',
    to: '/tests',
    action: 'شروع ارزیابی',
    Icon: ClipboardCheck,
    iconBg: 'bg-teal-50',
    iconColor: 'text-teal-600',
    actionClass: 'bg-teal-50 hover:bg-teal-100 text-teal-700',
  },
  {
    title: 'بازی فکری',
    description:
      'با بازی سرگرم‌کننده ۲۰۴۸، ذهن خود را به چالش بکشید و تمرکز، دقت و مهارت حل مسئله‌تان را تقویت کنید.',
    to: '/games',
    action: 'شروع بازی',
    Icon: Gamepad2,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    actionClass: 'bg-amber-50 hover:bg-amber-100 text-amber-700',
  },
]

export default function Home() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const checkUser = async () => {
      if (authService.isLoggedIn()) {
        try {
          const userData = await authService.getCurrentUser()
          setUser(userData)
        } catch {
          // صفحه خانه بدون اطلاعات کاربر هم قابل نمایش است.
        }
      }
    }
    checkUser()
  }, [])

  const isProfileIncomplete = Boolean(
    user && (!user.has_health_profile || !user.has_emergency_contact)
  )

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-3 py-4 sm:space-y-10 sm:px-6 sm:py-8 lg:px-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-500 p-5 text-white shadow-lg sm:rounded-3xl sm:p-10">
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1.5 text-xs font-medium text-white sm:text-sm">
            <Leaf className="h-4 w-4" strokeWidth={2.2} />
            به خانه سلامت و نشاط خوش آمدید
          </span>

          <h2 className="text-xl font-extrabold leading-8 sm:text-4xl sm:leading-tight">
            {user
              ? `${user.display_name || 'کاربر گرامی'}، روز خوبی داشته باشید!`
              : 'همراه سلامت و نشاط شما'}
          </h2>

          {user && isProfileIncomplete && (
            <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-400/90 px-4 py-3 text-xs font-semibold text-amber-950 sm:flex-row sm:items-center sm:justify-between sm:text-sm">
              <span className="flex items-center gap-2 leading-6">
                <TriangleAlert className="h-5 w-5 shrink-0" strokeWidth={2.4} />
                اطلاعات پروفایل یا مخاطب اضطراری شما هنوز کامل نشده است.
              </span>
              <Link
                to="/profile"
                className="inline-flex items-center gap-1 font-bold underline transition-colors hover:text-amber-900"
              >
                تکمیل پروفایل
                <ArrowLeft className="h-4 w-4" strokeWidth={2.4} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Main Content: Activities & Features */}
      <div className="grid grid-cols-1 items-start gap-6 sm:gap-8 lg:grid-cols-12">
        {/* Left Column: Today's Activities (4/12) */}
        <div className="space-y-6 lg:col-span-4">
          <h3 className="border-r-4 border-blue-500 pr-3 text-lg font-bold text-gray-800 sm:text-xl">
            برنامه امروز شما
          </h3>
          <TodayActivitiesCard />
        </div>

        {/* Right Column: Feature Cards (8/12) */}
        <div className="space-y-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="border-r-4 border-emerald-500 pr-3 text-lg font-bold text-gray-800 sm:text-xl">
              خدمات پرکاربرد
            </h3>
            <Link
              to="/tests/results"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 sm:text-sm"
            >
              نتایج تست‌های من
            </Link>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-lg shadow-blue-900/5 sm:rounded-3xl sm:p-5">
            <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-3">
              {FEATURE_CARDS.map(card => {
                const Icon = card.Icon
                return (
                  <div
                    key={card.to}
                    className="group flex min-h-[220px] flex-col justify-between rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md sm:min-h-[270px] sm:p-5"
                  >
                    <div className="space-y-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.iconBg}`}
                      >
                        <Icon className={`h-5 w-5 ${card.iconColor}`} strokeWidth={2.2} />
                      </div>
                      <h4 className="text-base font-bold text-gray-800">{card.title}</h4>
                      <p className="line-clamp-2 text-xs leading-relaxed text-gray-500">
                        {card.description}
                      </p>
                    </div>
                    <Link
                      to={card.to}
                      className={`mt-4 inline-flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-bold transition-colors ${card.actionClass}`}
                    >
                      {card.action}
                      <ArrowLeft className="h-3 w-3" strokeWidth={2.4} />
                    </Link>
                  </div>
                )
              })}
            </div>

            {/* Health Tip Section inside Right Column */}
            <section className="flex flex-col items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 sm:flex-row sm:gap-4 sm:p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
                <Lightbulb className="h-6 w-6" strokeWidth={2.1} />
              </div>
              <div className="text-center sm:text-right">
                <h4 className="text-sm font-bold text-emerald-900">نکته سلامتی</h4>
                <p className="text-xs leading-relaxed text-emerald-800">
                  نیم ساعت پیاده‌روی و حل کردن جدول، تا ۵۰ درصد از بروز اختلالات حافظه جلوگیری
                  می‌کند.
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Articles Section */}
      <section className="space-y-4 sm:space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="border-r-4 border-indigo-500 pr-3 text-lg font-bold text-gray-800 sm:text-2xl">
            جدیدترین مقالات
          </h3>
          <Link
            to="/articles"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            مشاهده همه
            <ArrowLeft className="h-4 w-4" strokeWidth={2.4} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
          <ArticleCard
            category="سلامت روان"
            categoryClass="bg-blue-50 text-blue-600"
            title="چگونه در دوران سالمندی نشاط خود را حفظ کنیم؟"
            description="بررسی تکنیک‌های ساده روانشناختی و ارتباطات اجتماعی مؤثر در بهبود شادکامی سالمندان."
            Icon={Brain}
          />
          <ArticleCard
            category="ورزش و تندرستی"
            categoryClass="bg-emerald-50 text-emerald-600"
            title="ورزش‌های ساده و مناسب برای خانه"
            description="تمرینات کششی و تعادلی ساده‌ای که می‌توانید در پذیرایی خانه برای سلامت مفاصل انجام دهید."
            Icon={Activity}
          />
        </div>
      </section>
    </div>
  )
}

function ArticleCard({ category, categoryClass, title, description, Icon }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all hover:shadow-md sm:flex-row">
      <div className="flex flex-1 flex-col justify-between space-y-4 p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-50 text-gray-600">
            <Icon className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${categoryClass}`}>
            {category}
          </span>
        </div>
        <h4 className="text-lg font-bold text-gray-800">{title}</h4>
        <p className="line-clamp-2 text-sm leading-relaxed text-gray-500">{description}</p>
        <Link
          to="/articles"
          className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
        >
          ادامه مطلب
          <ArrowLeft className="h-4 w-4" strokeWidth={2.4} />
        </Link>
      </div>
    </div>
  )
}
