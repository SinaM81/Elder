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

        setCategories(
          Array.isArray(data)
            ? data
            : Array.isArray(data?.results)
              ? data.results
              : []
        )
      } catch (error) {
        if (
          error.name === 'CanceledError' ||
          error.code === 'ERR_CANCELED'
        ) {
          return
        }

        console.error('خطا در دریافت دسته‌بندی‌ها:', error)

        setError(
          error.response?.data?.detail ||
            'دریافت دسته‌بندی‌های مقالات با خطا مواجه شد.'
        )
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
      className="space-y-6"
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="text-sm font-bold text-blue-600">
            موضوع مورد علاقه‌تان را انتخاب کنید
          </span>

          <h2
            id="article-categories-title"
            className="mt-2 text-2xl font-bold text-slate-800"
          >
            دسته‌بندی مقالات
          </h2>

          <p className="mt-2 text-sm leading-7 text-slate-500">
            برای مشاهده مقالات مرتبط، یکی از دسته‌بندی‌ها را انتخاب کنید.
          </p>
        </div>

        {!loading && !error && categories.length > 0 && (
          <span className="hidden text-sm text-slate-500 sm:block">
            {categories.length.toLocaleString('fa-IR')} دسته‌بندی
          </span>
        )}
      </div>

      {loading && <CategoriesSkeleton />}

      {!loading && error && (
        <CategoriesError
          message={error}
          onRetry={() => window.location.reload()}
        />
      )}

      {!loading && !error && categories.length === 0 && (
        <EmptyCategories />
      )}

      {!loading && !error && categories.length > 0 && (
        <div
          className="
            grid grid-cols-1 gap-5
            sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4
          "
        >
          {categories.map(category => (
            <CategoryCard
              key={category.id ?? category.slug}
              category={category}
            />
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
        grid grid-cols-1 gap-5
        sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4
      "
    >
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="
            h-64 animate-pulse rounded-3xl
            border border-slate-200 bg-white p-6
          "
        >
          <div className="flex items-start justify-between">
            <div className="h-14 w-14 rounded-2xl bg-slate-200" />
            <div className="h-7 w-20 rounded-full bg-slate-200" />
          </div>

          <div className="mt-6 h-5 w-1/2 rounded bg-slate-200" />

          <div className="mt-5 space-y-3">
            <div className="h-3 rounded bg-slate-100" />
            <div className="h-3 rounded bg-slate-100" />
            <div className="h-3 w-3/4 rounded bg-slate-100" />
          </div>

          <div className="mt-7 h-4 w-28 rounded bg-slate-200" />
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
        rounded-3xl border border-red-100
        bg-red-50 px-6 py-10 text-center
      "
    >
      <div className="text-4xl" aria-hidden="true">
        ⚠️
      </div>

      <h3 className="mt-4 font-bold text-red-700">
        دریافت اطلاعات ناموفق بود
      </h3>

      <p className="mt-2 text-sm leading-7 text-red-600">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="
          mt-5 rounded-xl bg-red-600
          px-5 py-2.5 text-sm font-bold text-white
          transition-colors hover:bg-red-700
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
        rounded-3xl border border-dashed border-slate-300
        bg-white px-6 py-12 text-center
      "
    >
      <div className="text-5xl" aria-hidden="true">
        📭
      </div>

      <h3 className="mt-4 font-bold text-slate-700">
        دسته‌بندی‌ای وجود ندارد
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        هنوز هیچ دسته‌بندی مقاله‌ای منتشر نشده است.
      </p>
    </div>
  )
}
