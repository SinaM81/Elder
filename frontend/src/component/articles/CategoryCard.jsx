import { Link } from 'react-router-dom'

const DEFAULT_ICON = '📚'

export default function CategoryCard({ category }) {
  const { name, slug, icon, image, description, articles_count, article_count } = category

  const articlesCount = articles_count ?? article_count ?? 0

  return (
    <Link
      to={`/articles/category/${encodeURIComponent(slug)}`}
      className="
        group relative block h-full overflow-hidden
        rounded-2xl sm:rounded-3xl
        border border-slate-200
        bg-white
        p-4 sm:p-5 lg:p-6
        shadow-sm
        transition-all duration-300
        hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg
        focus:outline-none focus:ring-2 focus:ring-blue-500
        focus:ring-offset-2
      "
      >
        {image && (
          <img
            src={image}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-10 transition duration-300 group-hover:scale-105 group-hover:opacity-15"
          />
        )}
      {/* دایره تزئینی پس‌زمینه */}
      <div
        aria-hidden="true"
        className="
          absolute -left-10 -top-10
          h-24 w-24
          sm:-left-12 sm:-top-12
          sm:h-32 sm:w-32
          rounded-full bg-blue-50
          transition-transform duration-300
          group-hover:scale-125
        "
      />

      <div className="relative flex h-full flex-col">
        <div className="flex items-start justify-between gap-3 sm:gap-4">
          {/* آیکون دسته‌بندی */}
          <div
            className="
              flex h-11 w-11
              sm:h-12 sm:w-12
              lg:h-14 lg:w-14
              shrink-0 items-center justify-center
              rounded-xl sm:rounded-2xl
              bg-blue-50
              text-2xl sm:text-3xl
              transition-colors duration-300
              group-hover:bg-blue-100
            "
          >
            {icon || DEFAULT_ICON}
          </div>

          {/* تعداد مقالات */}
          <span
            className="
              shrink-0
              rounded-full bg-slate-100
              px-2.5 py-1
              sm:px-3
              text-[11px] sm:text-xs
              font-medium text-slate-600
              whitespace-nowrap
            "
          >
            {articlesCount.toLocaleString('fa-IR')} مقاله
          </span>
        </div>

        <h3
          className="
            mt-4 sm:mt-5
            text-base sm:text-lg
            font-bold text-slate-800
            leading-7
            transition-colors group-hover:text-blue-700
          "
        >
          {name}
        </h3>

        <p
          className="
            mt-2 sm:mt-3
            line-clamp-2 sm:line-clamp-3
            flex-1
            text-xs sm:text-sm
            leading-6 sm:leading-7
            text-slate-500
          "
        >
          {description || 'مقالات مرتبط با این دسته‌بندی را مشاهده کنید.'}
        </p>

        <div
          className="
            mt-4 sm:mt-5
            flex items-center gap-2
            text-xs sm:text-sm
            font-bold text-blue-600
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
