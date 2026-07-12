import { Link } from 'react-router-dom'

const DEFAULT_ICON = '📚'

export default function CategoryCard({ category }) {
  const {
    name,
    slug,
    icon,
    description,
    articles_count,
    article_count,
  } = category

  const articlesCount = articles_count ?? article_count ?? 0

  return (
    <Link
      to={`/articles/category/${encodeURIComponent(slug)}`}
      className="
        group relative block h-full overflow-hidden
        rounded-3xl border border-slate-200
        bg-white p-6 shadow-sm
        transition-all duration-300
        hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg
        focus:outline-none focus:ring-2 focus:ring-blue-500
        focus:ring-offset-2
      "
    >
      {/* دایره تزئینی پس‌زمینه */}
      <div
        aria-hidden="true"
        className="
          absolute -left-12 -top-12 h-32 w-32
          rounded-full bg-blue-50
          transition-transform duration-300
          group-hover:scale-125
        "
      />

      <div className="relative flex h-full flex-col">
        <div className="flex items-start justify-between gap-4">
          {/* آیکون دسته‌بندی */}
          <div
            className="
              flex h-14 w-14 shrink-0 items-center justify-center
              rounded-2xl bg-blue-50 text-3xl
              transition-colors duration-300
              group-hover:bg-blue-100
            "
          >
            {icon || DEFAULT_ICON}
          </div>

          {/* تعداد مقالات */}
          <span
            className="
              rounded-full bg-slate-100
              px-3 py-1 text-xs font-medium text-slate-600
            "
          >
            {articlesCount.toLocaleString('fa-IR')} مقاله
          </span>
        </div>

        <h3
          className="
            mt-5 text-lg font-bold text-slate-800
            transition-colors group-hover:text-blue-700
          "
        >
          {name}
        </h3>

        <p
          className="
            mt-3 line-clamp-3 flex-1
            text-sm leading-7 text-slate-500
          "
        >
          {description || 'مقالات مرتبط با این دسته‌بندی را مشاهده کنید.'}
        </p>

        <div
          className="
            mt-5 flex items-center gap-2
            text-sm font-bold text-blue-600
          "
        >
          <span>مشاهده مقالات</span>

          <span
            aria-hidden="true"
            className="
              transition-transform duration-300
              group-hover:-translate-x-1
            "
          >
            ←
          </span>
        </div>
      </div>
    </Link>
  )
}
    