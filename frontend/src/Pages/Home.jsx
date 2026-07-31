import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import authService from '../Services/authservice'

export default function Home() {
  const [user, setUser] = useState(null)
  const [isUserLoading, setIsUserLoading] = useState(true)

  useEffect(() => {
    const checkUser = async () => {
      if (authService.isLoggedIn()) {
        try {
          const userData = await authService.getCurrentUser()
          setUser(userData)
        } catch (error) {
          console.error('Error fetching user for home page:', error)
        }
      }
      setIsUserLoading(false)
    }
    checkUser()
  }, [])

  // چک کردن اینکه آیا پروفایل کاربر ناقص است یا خیر
  const isProfileIncomplete = Boolean(
    user && (!user.has_health_profile || !user.has_emergency_contact)
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* ۱. بخش Hero (خوش‌آمدگویی هوشمند) */}
      <section className="bg-gradient-to-r from-blue-500 to-emerald-500 rounded-3xl p-6 sm:p-10 text-white shadow-lg relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
        <div className="absolute -left-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>

        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="bg-white/20 text-white text-xs sm:text-sm px-3 py-1.5 rounded-full font-medium">
            🌿 به خانه بهزیستی و سلامت خوش آمدید
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold leading-tight">
            {user
              ? `${user.display_name || 'کاربر گرامی'}، روز خوبی داشته باشید!`
              : 'همراه سلامت و نشاط شما در دوران سالمندی'}
          </h2>
          <p className="text-sm sm:text-lg text-white/90 leading-relaxed">
            امروز چه برنامه‌ای برای مراقبت از سلامت خود دارید؟ می‌توانید حال و روز خود را ثبت کنید،
            بازی‌های فکری انجام دهید یا یک تست خودارزیابی سریع بزنید.
          </p>

          {/* نمایش هشدار ملایم تکمیل پروفایل در صورتی که کاربر وارد شده ولی پروفایلش ناقص است */}
          {user && isProfileIncomplete && (
            <div className="mt-4 bg-amber-400/90 text-amber-950 px-4 py-3 rounded-2xl flex items-center justify-between text-xs sm:text-sm font-semibold border border-amber-300">
              <span className="flex items-center gap-2">
                ⚠️ اطلاعات پروفایل یا مخاطب اضطراری شما هنوز کامل نشده است.
              </span>
              <Link to="/profile" className="underline hover:text-amber-900 transition-colors">
                تکمیل پروفایل ←
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ۲. بخش ابزارهای اصلی و تعاملی (خدمات کلیدی سیستم) */}
      <section className="space-y-6">
        <h3 className="text-xl sm:text-2xl font-bold text-gray-800 border-r-4 border-emerald-500 pr-3">
          خدمات و ابزارهای پرکاربرد
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* کارت ۱: ثبت حال روزانه */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-pink-50 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                😊
              </div>
              <h4 className="text-lg sm:text-xl font-bold text-gray-800">ثبت و پایش حال روزانه</h4>
              <p className="text-sm text-gray-500 leading-relaxed">
                احساسات و علائم روزانه خود را در سیستم یادداشت کنید و نمودار تغییرات خلقی خود را در
                طول زمان دنبال نمایید.
              </p>
            </div>
            <Link
              to="/mood"
              className="mt-6 inline-flex items-center justify-center w-full bg-pink-50 hover:bg-pink-100 text-pink-700 font-bold py-3 px-4 rounded-2xl transition-colors text-sm sm:text-base"
            >
              ثبت وضعیت امروز
            </Link>
          </div>

          {/* کارت ۲: تست روانشناسی GDS-15 */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-teal-50 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                📋
              </div>
              <h4 className="text-lg sm:text-xl font-bold text-gray-800">تست سنجش افسردگی (GDS)</h4>
              <p className="text-sm text-gray-500 leading-relaxed">
                با پاسخ به ۱۵ سوال ساده بومی‌سازی شده، وضعیت سلامت روان و شاخص شادکامی خود را در چند
                دقیقه بسنجید.
              </p>
            </div>
            <Link
              to="/tests"
              className="mt-6 inline-flex items-center justify-center w-full bg-teal-50 hover:bg-teal-100 text-teal-700 font-bold py-3 px-4 rounded-2xl transition-colors text-sm sm:text-base"
            >
              شروع ارزیابی
            </Link>
          </div>

          {/* کارت ۳: بازی تقویت حافظه ۲۰۴۸ */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                🧩
              </div>
              <h4 className="text-lg sm:text-xl font-bold text-gray-800">بازی فکری و تقویت ذهن</h4>
              <p className="text-sm text-gray-500 leading-relaxed">
                بازی محبوب ۲۰۴۸ ابزاری عالی برای به چالش کشیدن ذهن، بهبود تمرکز و پیشگیری از کاهش
                توان شناختی است.
              </p>
            </div>
            <Link
              to="/games"
              className="mt-6 inline-flex items-center justify-center w-full bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold py-3 px-4 rounded-2xl transition-colors text-sm sm:text-base"
            >
              شروع بازی فکری
            </Link>
          </div>
        </div>
      </section>

      {/* ۳. بخش پیام انگیزاننده و سلامت روز */}
      <section className="bg-emerald-50/50 border border-emerald-100/50 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-16 h-16 shrink-0 bg-white rounded-2xl flex items-center justify-center text-3xl shadow-sm">
          💡
        </div>
        <div className="space-y-2 text-center sm:text-right">
          <h4 className="text-base sm:text-lg font-bold text-emerald-900">نکته سلامتی امروز</h4>
          <p className="text-sm text-emerald-800 leading-relaxed">
            «نیم ساعت پیاده‌روی ملایم روزانه، نوشیدن آب کافی و حل کردن جدول یا بازی‌های فکری، تا ۵۰
            درصد از بروز اختلالات تمرکز و حافظه در سالمندی جلوگیری می‌کند.»
          </p>
        </div>
      </section>

      {/* ۴. بخش مقالات آموزشی و سبک زندگی سالم */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl sm:text-2xl font-bold text-gray-800 border-r-4 border-blue-500 pr-3">
            جدیدترین مقالات و آموزش‌ها
          </h3>
          <Link to="/articles" className="text-sm font-semibold text-blue-600 hover:underline">
            مشاهده همه مقالات ←
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row">
            <div className="p-6 flex flex-col justify-between space-y-4">
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full self-start">
                سلامت روان
              </span>
              <h4 className="text-lg font-bold text-gray-800">
                چگونه در دوران سالمندی نشاط خود را حفظ کنیم؟
              </h4>
              <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">
                بررسی تکنیک‌های ساده روانشناختی، تغذیه مناسب و ارتباطات اجتماعی مؤثر در بهبود
                شادکامی سالمندان.
              </p>
              <Link
                to="/articles"
                className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 transition-colors self-start"
              >
                ادامه مطلب...
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row">
            <div className="p-6 flex flex-col justify-between space-y-4">
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full self-start">
                ورزش و تندرستی
              </span>
              <h4 className="text-lg font-bold text-gray-800">ورزش‌های ساده و مناسب برای خانه</h4>
              <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">
                تمرینات کششی و تعادلی ساده‌ای که بدون نیاز به تجهیزات می‌توانید در پذیرایی خانه برای
                سلامت مفاصل انجام دهید.
              </p>
              <Link
                to="/articles"
                className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 transition-colors self-start"
              >
                ادامه مطلب...
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
