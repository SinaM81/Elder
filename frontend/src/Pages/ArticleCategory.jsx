import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import articleService from '../Services/articleService'

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1000&q=80'

const SORT_OPTIONS = [
  { value: '-published_at', label: 'جدیدترین' },
  { value: 'published_at', label: 'قدیمی‌ترین' },
  { value: '-views_count', label: 'پربازدیدترین' },
  { value: 'title', label: 'عنوان الفبایی' },
]

function normalizeList(data) {
  if (Array.isArray(data)) {
    return {
      items: data,
      count: data.length,
      next: null,
      previous: null,
    }
  }

  return {
    items: Array.isArray(data?.results) ? data.results : [],
    count: Number(data?.count ?? 0),
    next: data?.next ?? null,
    previous: data?.previous ?? null,
  }
}

export default function ArticleCategory() {
  const { slug = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()

  const categorySlug = useMemo(() => {
    try {
      return decodeURIComponent(slug)
    } catch {
      return slug
    }
  }, [slug])

  const search = searchParams.get('search') || ''
  const ordering = searchParams.get('ordering') || '-published_at'
  const page = Math.max(Number(searchParams.get('page')) || 1, 1)

  const [searchInput, setSearchInput] = useState(search)
  const [category, setCategory] = useState(null)
  const [articles, setArticles] = useState([])
  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setSearchInput(search)
  }, [search])

  useEffect(() => {
    const controller = new AbortController()

    async function fetchCategoryPage() {
      try {
        setLoading(true)
        setError('')

        const [articlesResponse, categoriesResponse] = await Promise.all([
          articleService.getArticles(
            {
              category: categorySlug,
              ordering,
              page,
              ...(search ? { search } : {}),
            },
            {
              signal: controller.signal,
            }
          ),
          articleService.getCategories({
            signal: controller.signal,
          }),
        ])

        const articleData = normalizeList(articlesResponse.data)
        const categoryData = normalizeList(categoriesResponse.data)

        const selectedCategory = categoryData.items.find(
          item => String(item.slug) === categorySlug
        )

        setCategory(selectedCategory || null)
        setArticles(articleData.items)
        setPagination({
          count: articleData.count,
          next: articleData.next,
          previous: articleData.previous,
        })
      } catch (error) {
        if (
          error.name === 'CanceledError' ||
          error.code === 'ERR_CANCELED'
        ) {
          return
        }

        console.error('خطا در دریافت مقالات دسته‌بندی:', error)

        setError(
          error.response?.data?.detail ||
            'دریافت مقالات این دسته‌بندی با خطا مواجه شد.'
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    if (categorySlug) {
      fetchCategoryPage()
    }

    return () => controller.abort()
  }, [categorySlug, search, ordering, page])

  function updateQuery(updates) {
    const nextParams = new URLSearchParams(searchParams)

    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') {
        nextParams.delete(key)
      } else {
        nextParams.set(key, String(value))
      }
    })

    setSearchParams(nextParams)
  }

  function handleSearch(event) {
    event.preventDefault()
    updateQuery({
      search: searchInput.trim(),
      page: 1,
    })
  }

  function clearSearch() {
    setSearchInput('')
    updateQuery({
      search: '',
      page: 1,
    })
  }

  function changePage(nextPage) {
    if (nextPage < 1) return

    updateQuery({ page: nextPage })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (error) {
    return <CategoryError message={error} />
  }

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50">
      <CategoryHero
        category={category}
        fallbackName={categorySlug}
        count={pagination.count}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <CategoryToolbar
          searchInput={searchInput}
          setSearchInput={setSearchInput}
          ordering={ordering}
          onOrderingChange={value =>
            updateQuery({ ordering: value, page: 1 })
          }
          onSearch={handleSearch}
          onClearSearch={clearSearch}
        />

        {loading ? (
          <ArticleGridSkeleton />
        ) : articles.length > 0 ? (
          <>
            <section
              aria-label="لیست مقالات دسته‌بندی"
              className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
            >
              {articles.map(article => (
                <ArticleCard
                  key={article.id ?? article.slug}
                  article={article}
                />
              ))}
            </section>

            <CategoryPagination
              page={page}
              count={pagination.count}
              hasNext={Boolean(pagination.next)}
              hasPrevious={Boolean(pagination.previous)}
              onPageChange={changePage}
            />
          </>
        ) : (
          <EmptyArticles
            hasSearch={Boolean(search)}
            onClearSearch={clearSearch}
          />
        )}
      </div>
    </main>
  )
}

function CategoryHero({ category, fallbackName, count }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-l from-emerald-700 via-emerald-600 to-teal-500 text-white">
      <div
        aria-hidden="true"
        className="absolute -left-16 -top-24 h-72 w-72 rounded-full bg-white/10"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 right-1/3 h-56 w-56 rounded-full bg-white/10"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <nav className="text-sm text-emerald-50">
          <Link to="/" className="hover:text-white">
            خانه
          </Link>
          <span className="mx-2">/</span>
          <Link to="/articles" className="hover:text-white">
            مقالات
          </Link>
          <span className="mx-2">/</span>
          <span>{category?.name || fallbackName}</span>
        </nav>

        <div className="mt-8 max-w-3xl">
          {category?.icon && (
            <div className="mb-5 text-5xl" aria-hidden="true">
              {category.icon}
            </div>
          )}

          <p className="font-bold text-emerald-100">دسته‌بندی مقالات</p>

          <h1 className="mt-3 text-3xl font-black md:text-5xl">
            {category?.name || fallbackName}
          </h1>

          <p className="mt-5 max-w-2xl leading-8 text-emerald-50">
            {category?.description ||
              'مقالات آموزشی و تخصصی این دسته‌بندی را مطالعه کنید.'}
          </p>

          {!Number.isNaN(count) && (
            <p className="mt-5 inline-flex rounded-full bg-white/15 px-4 py-2 text-sm">
              {count.toLocaleString('fa-IR')} مقاله
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

function CategoryToolbar({
  searchInput,
  setSearchInput,
  ordering,
  onOrderingChange,
  onSearch,
  onClearSearch,
}) {
  return (
    <section className="rounded-3xl bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row">
        <form onSubmit={onSearch} className="flex flex-1 gap-2">
          <label htmlFor="article-search" className="sr-only">
            جستجو در مقالات
          </label>

          <input
            id="article-search"
            type="search"
            value={searchInput}
            onChange={event => setSearchInput(event.target.value)}
            placeholder="جستجو در عنوان و متن مقالات..."
            className="min-w-0 flex-1 rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          />

          {searchInput && (
            <button
              type="button"
              onClick={onClearSearch}
              className="rounded-2xl border border-slate-200 px-4 text-sm font-bold text-slate-600 hover:bg-slate-50"
            >
              پاک کردن
            </button>
          )}

          <button
            type="submit"
            className="rounded-2xl bg-emerald-600 px-5 py-3 font-bold text-white transition hover:bg-emerald-700"
          >
            جستجو
          </button>
        </form>

        <div className="flex items-center gap-3">
          <label
            htmlFor="article-ordering"
            className="shrink-0 text-sm font-bold text-slate-600"
          >
            مرتب‌سازی:
          </label>

          <select
            id="article-ordering"
            value={ordering}
            onChange={event => onOrderingChange(event.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500 lg:w-52"
          >
            {SORT_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  )
}

function ArticleCard({ article }) {
  const image =
    article.thumbnail ||
    article.cover_image ||
    article.image ||
    FALLBACK_IMAGE

  const publishedDate =
    article.published_at || article.created_at || null

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link
        to={`/articles/${encodeURIComponent(article.slug)}`}
        className="relative block overflow-hidden"
      >
        <img
          src={image}
          alt={article.title}
          loading="lazy"
          className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
        />

        {article.is_featured && (
          <span className="absolute right-4 top-4 rounded-full bg-amber-400 px-3 py-1.5 text-xs font-black text-amber-950">
            ویژه
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
          {publishedDate && (
            <span>
              {new Intl.DateTimeFormat('fa-IR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              }).format(new Date(publishedDate))}
            </span>
          )}

          {article.reading_time && (
            <span>
              {Number(article.reading_time).toLocaleString('fa-IR')} دقیقه
            </span>
          )}

          {typeof article.views_count === 'number' && (
            <span>
              {article.views_count.toLocaleString('fa-IR')} بازدید
            </span>
          )}
        </div>

        <h2 className="mt-4 text-xl font-black leading-8 text-slate-900">
          <Link
            to={`/articles/${encodeURIComponent(article.slug)}`}
            className="transition-colors hover:text-emerald-700"
          >
            {article.title}
          </Link>
        </h2>

        <p className="mt-3 line-clamp-3 flex-1 leading-7 text-slate-600">
          {article.summary ||
            article.excerpt ||
            'برای مطالعه کامل این مقاله روی عنوان کلیک کنید.'}
        </p>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-sm font-medium text-slate-500">
            {article.author?.full_name ||
              article.author?.username ||
              article.author_name ||
              'تحریریه'}
          </span>

          <Link
            to={`/articles/${encodeURIComponent(article.slug)}`}
            className="text-sm font-black text-emerald-700 hover:text-emerald-800"
          >
            مطالعه مقاله ←
          </Link>
        </div>
      </div>
    </article>
  )
}

function CategoryPagination({
  page,
  count,
  hasNext,
  hasPrevious,
  onPageChange,
}) {
  if (!hasNext && !hasPrevious) return null

  return (
    <nav
      aria-label="صفحه‌بندی مقالات"
      className="mt-10 flex items-center justify-center gap-3"
    >
      <button
        type="button"
        disabled={!hasPrevious}
        onClick={() => onPageChange(page - 1)}
        className="rounded-xl border border-slate-200 bg-white px-5 py-3 font-bold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        صفحه قبل
      </button>

      <span className="rounded-xl bg-emerald-50 px-5 py-3 font-black text-emerald-700">
        صفحه {page.toLocaleString('fa-IR')}
      </span>

      <button
        type="button"
        disabled={!hasNext}
        onClick={() => onPageChange(page + 1)}
        className="rounded-xl border border-slate-200 bg-white px-5 py-3 font-bold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        صفحه بعد
      </button>

      <span className="hidden text-sm text-slate-500 sm:inline">
        مجموع {count.toLocaleString('fa-IR')} مقاله
      </span>
    </nav>
  )
}

function ArticleGridSkeleton() {
  return (
    <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse overflow-hidden rounded-3xl bg-white shadow-sm"
        >
          <div className="h-56 bg-slate-200" />
          <div className="p-6">
            <div className="h-3 w-1/3 rounded bg-slate-200" />
            <div className="mt-5 h-6 w-5/6 rounded bg-slate-200" />
            <div className="mt-3 h-6 w-2/3 rounded bg-slate-200" />
            <div className="mt-6 space-y-3">
              <div className="h-3 rounded bg-slate-100" />
              <div className="h-3 rounded bg-slate-100" />
              <div className="h-3 w-3/4 rounded bg-slate-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function EmptyArticles({ hasSearch, onClearSearch }) {
  return (
    <section className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <div className="text-5xl" aria-hidden="true">
        📭
      </div>

      <h2 className="mt-5 text-xl font-black text-slate-900">
        مقاله‌ای پیدا نشد
      </h2>

      <p className="mt-3 text-slate-500">
        {hasSearch
          ? 'نتیجه‌ای برای عبارت جستجو شده در این دسته‌بندی وجود ندارد.'
          : 'هنوز مقاله‌ای در این دسته‌بندی منتشر نشده است.'}
      </p>

      {hasSearch && (
        <button
          type="button"
          onClick={onClearSearch}
          className="mt-6 rounded-2xl bg-emerald-600 px-6 py-3 font-bold text-white hover:bg-emerald-700"
        >
          حذف جستجو
        </button>
      )}
    </section>
  )
}

function CategoryError({ message }) {
  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 px-4 py-16">
      <section className="mx-auto max-w-2xl rounded-3xl bg-white p-8 text-center shadow-sm">
        <div className="text-5xl" aria-hidden="true">
          ⚠️
        </div>

        <h1 className="mt-5 text-2xl font-black text-slate-900">
          خطا در دریافت مقالات
        </h1>

        <p className="mt-3 leading-8 text-slate-600">{message}</p>

        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-2xl bg-emerald-600 px-6 py-3 font-bold text-white hover:bg-emerald-700"
          >
            تلاش مجدد
          </button>

          <Link
            to="/articles"
            className="rounded-2xl border border-slate-200 px-6 py-3 font-bold text-slate-700 hover:bg-slate-50"
          >
            دسته‌بندی‌ها
          </Link>
        </div>
      </section>
    </main>
  )
}
