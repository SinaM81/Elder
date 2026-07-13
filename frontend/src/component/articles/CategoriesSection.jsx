import { useEffect, useState } from 'react'
import articleService from '../../Services/articleService'
import CategoryCard from './CategoryCard'

export default function CategoriesSection() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function fetchCategories() {
      try {
        setLoading(true)
        setError('')

        const response = await articleService.getCategories({
          signal: controller.signal,
        })

        const data = response.data

        setCategories(Array.isArray(data) ? data : Array.isArray(data?.results) ? data.results : [])
      } catch (error) {
        if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
          return
        }

        console.error('خطا در دریافت دسته‌بندی‌ها:', error)

        setError(error.response?.data?.detail || 'دریافت دسته‌بندی‌های مقالات با خطا مواجه شد.')
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchCategories()

    return () => {
      controller.abort()
    }
  }, [])

  return (
    <section
      aria-labelledby="article-categories-title"
      className="
        w-full px-1
        space-y-5 sm:space-y-6 lg:space-y-8
      "
    >
      <div
        className="
          flex flex-col gap-4
          sm:flex-row sm:items-end sm:justify-between
        "
      >
        <div className="min-w-0">
          <span
            className="
              text-xs sm:text-sm
              font-bold text-blue-600
            "
          >
            موضوع مورد علاقه‌تان را انتخاب کنید
          </span>

          <h2
            id="article-categories-title"
            className="
              mt-2
              text-xl sm:text-2xl lg:text-3xl
              font-bold text-slate-800
              leading-9
            "
          >
            دسته‌بندی مقالات
          </h2>

          <p
            className="
              mt-2
              max-w-2xl
              text-sm sm:text-base
              leading-7 sm:leading-8
              text-slate-500
            "
          >
            برای مشاهده مقالات مرتبط، یکی از دسته‌بندی‌ها را انتخاب کنید.
          </p>
        </div>

        {!loading && !error && categories.length > 0 && (
          <span
            className="
              inline-flex w-fit items-center justify-center
              rounded-full bg-slate-100
              px-3 py-1.5
              text-xs sm:text-sm
              font-medium text-slate-500
            "
          >
            {categories.length.toLocaleString('fa-IR')} دسته‌بندی
          </span>
        )}
      </div>

      {loading && <CategoriesSkeleton />}

      {!loading && error && (
        <CategoriesError message={error} onRetry={() => window.location.reload()} />
      )}

      {!loading && !error && categories.length === 0 && <EmptyCategories />}

      {!loading && !error && categories.length > 0 && (
        <div
          className="
            grid gap-4 sm:gap-5 lg:gap-6
            grid-cols-1
            sm:grid-cols-2
            lg:grid-cols-3
            xl:grid-cols-4
          "
        >
          {categories.map(category => (
            <CategoryCard key={category.id ?? category.slug} category={category} />
          ))}
        </div>
      )}
    </section>
  )
}

function CategoriesSkeleton() {
  return (
    <div
      aria-label="در حال دریافت دسته‌بندی‌ها"
      className="
        grid gap-4 sm:gap-5 lg:gap-6
        grid-cols-1
        sm:grid-cols-2
        lg:grid-cols-3
        xl:grid-cols-4
      "
    >
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="
            h-52 sm:h-60 lg:h-64
            animate-pulse
            rounded-2xl sm:rounded-3xl
            border border-slate-200
            bg-white
            p-4 sm:p-5 lg:p-6
          "
        >
          <div className="flex items-start justify-between gap-3">
            <div
              className="
                h-12 w-12 sm:h-14 sm:w-14
                rounded-2xl bg-slate-200
              "
            />

            <div
              className="
                h-6 w-16 sm:h-7 sm:w-20
                rounded-full bg-slate-200
              "
            />
          </div>

          <div
            className="
              mt-5 sm:mt-6
              h-4 sm:h-5
              w-1/2
              rounded bg-slate-200
            "
          />

          <div className="mt-4 sm:mt-5 space-y-2.5 sm:space-y-3">
            <div className="h-3 rounded bg-slate-100" />
            <div className="h-3 rounded bg-slate-100" />
            <div className="h-3 w-3/4 rounded bg-slate-100" />
          </div>

          <div
            className="
              mt-6 sm:mt-7
              h-4 w-24 sm:w-28
              rounded bg-slate-200
            "
          />
        </div>
      ))}
    </div>
  )
}

function CategoriesError({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="
        rounded-2xl sm:rounded-3xl
        border border-red-100
        bg-red-50
        px-4 py-8
        sm:px-6 sm:py-10
        text-center
      "
    >
      <div className="text-4xl sm:text-5xl" aria-hidden="true">
        ⚠️
      </div>

      <h3
        className="
          mt-4
          text-base sm:text-lg
          font-bold text-red-700
        "
      >
        دریافت اطلاعات ناموفق بود
      </h3>

      <p
        className="
          mx-auto mt-2
          max-w-xl
          text-sm sm:text-base
          leading-7 sm:leading-8
          text-red-600
        "
      >
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="
          mt-5
          inline-flex min-h-11 items-center justify-center
          rounded-xl
          bg-red-600
          px-5 py-2.5
          text-sm sm:text-base
          font-bold text-white
          transition-all duration-200
          hover:bg-red-700
          active:scale-95
          focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2
        "
      >
        تلاش مجدد
      </button>
    </div>
  )
}

function EmptyCategories() {
  return (
    <div
      className="
        rounded-2xl sm:rounded-3xl
        border border-dashed border-slate-300
        bg-white
        px-4 py-10
        sm:px-6 sm:py-12
        text-center
      "
    >
      <div className="text-5xl sm:text-6xl" aria-hidden="true">
        📭
      </div>

      <h3
        className="
          mt-4
          text-base sm:text-lg
          font-bold text-slate-700
        "
      >
        دسته‌بندی‌ای وجود ندارد
      </h3>

      <p
        className="
          mt-2
          text-sm sm:text-base
          leading-7
          text-slate-500
        "
      >
        هنوز هیچ دسته‌بندی مقاله‌ای منتشر نشده است.
      </p>
    </div>
  )
}
