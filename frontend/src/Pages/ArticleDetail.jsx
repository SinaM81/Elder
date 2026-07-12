import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import articleService from '../Services/articleService'

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1400&q=80'

export default function ArticleDetail() {
  const { slug } = useParams()

  const [article, setArticle] = useState(null)
  const [relatedArticles, setRelatedArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const decodedSlug = useMemo(() => {
    return slug ? decodeURIComponent(slug) : ''
  }, [slug])

  useEffect(() => {
    const controller = new AbortController()

    async function fetchArticle() {
      try {
        setLoading(true)
        setError('')

        const response = await articleService.getArticleDetail(decodedSlug, {
          signal: controller.signal,
        })

        const articleData = response.data
        setArticle(articleData)

        if (articleData?.category?.slug) {
          fetchRelatedArticles(articleData.category.slug, articleData.slug, controller)
        }
      } catch (error) {
        if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
          return
        }

        console.error('خطا در دریافت مقاله:', error)

        setError(
          error.response?.data?.detail ||
            'دریافت اطلاعات مقاله با خطا مواجه شد.'
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    async function fetchRelatedArticles(categorySlug, currentSlug, controller) {
      try {
        const response = await articleService.getArticles(
          {
            category: categorySlug,
            ordering: '-published_at',
          },
          {
            signal: controller.signal,
          }
        )

        const data = response.data
        const articles = Array.isArray(data)
          ? data
          : Array.isArray(data?.results)
            ? data.results
            : []

        setRelatedArticles(
          articles
            .filter(item => item.slug !== currentSlug)
            .slice(0, 3)
        )
      } catch (error) {
        if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
          return
        }

        console.error('خطا در دریافت مقالات مرتبط:', error)
      }
    }

    if (decodedSlug) {
      fetchArticle()
    }

    return () => {
      controller.abort()
    }
  }, [decodedSlug])

  if (loading) {
    return <ArticleDetailSkeleton />
  }

  if (error) {
    return <ArticleDetailError message={error} />
  }

  if (!article) {
    return <ArticleNotFound />
  }

  return (
    <main dir="rtl" className="bg-slate-50">
      <article className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <ArticleBreadcrumb article={article} />

        <ArticleHeader article={article} />

        <ArticleHeroImage article={article} />

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-8">
            <ArticleContent article={article} />

            {article.author && <AuthorBox author={article.author} />}
          </div>

          <ArticleSidebar article={article} relatedArticles={relatedArticles} />
        </div>
      </article>
    </main>
  )
}

function ArticleBreadcrumb({ article }) {
  return (
    <nav className="mb-6 text-sm text-slate-500">
      <ol className="flex flex-wrap items-center gap-2">
        <li>
          <Link to="/" className="transition-colors hover:text-blue-600">
            خانه
          </Link>
        </li>

        <li>/</li>

        <li>
          <Link to="/articles" className="transition-colors hover:text-blue-600">
            مقالات
          </Link>
        </li>

        {article.category && (
          <>
            <li>/</li>

            <li>
              <Link
                to={`/articles/category/${encodeURIComponent(article.category.slug)}`}
                className="transition-colors hover:text-blue-600"
              >
                {article.category.name}
              </Link>
            </li>
          </>
        )}
      </ol>
    </nav>
  )
}

function ArticleHeader({ article }) {
  return (
    <header className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
      <div className="flex flex-wrap items-center gap-3">
        {article.category && (
          <Link
            to={`/articles/category/${encodeURIComponent(article.category.slug)}`}
            className="rounded-full bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700 transition-colors hover:bg-blue-100"
          >
            {article.category.name}
          </Link>
        )}

        {article.is_featured && (
          <span className="rounded-full bg-amber-50 px-4 py-2 text-sm font-bold text-amber-700">
            مقاله ویژه
          </span>
        )}
      </div>

      <h1 className="mt-6 text-3xl font-black leading-relaxed text-slate-900 md:text-5xl">
        {article.title}
      </h1>

      {article.summary && (
        <p className="mt-5 max-w-4xl text-base leading-8 text-slate-600 md:text-lg">
          {article.summary}
        </p>
      )}

      <ArticleMeta article={article} />
    </header>
  )
}

function ArticleMeta({ article }) {
  const publishedDate =
    article.published_at || article.created_at || article.updated_at

  return (
    <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-5 text-sm text-slate-500">
      {article.author && (
        <div className="flex items-center gap-3">
          <img
            src={article.author.avatar || article.author.image || FALLBACK_IMAGE}
            alt={article.author.full_name || article.author.username || 'نویسنده'}
            className="h-10 w-10 rounded-full object-cover"
          />

          <span>
            نوشته شده توسط{' '}
            <strong className="font-bold text-slate-700">
              {article.author.full_name || article.author.username}
            </strong>
          </span>
        </div>
      )}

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
        <span>{article.reading_time.toLocaleString('fa-IR')} دقیقه مطالعه</span>
      )}

      {typeof article.views_count === 'number' && (
        <span>{article.views_count.toLocaleString('fa-IR')} بازدید</span>
      )}
    </div>
  )
}

function ArticleHeroImage({ article }) {
  const image =
    article.cover_image ||
    article.image ||
    article.thumbnail ||
    FALLBACK_IMAGE

  return (
    <div className="mt-8 overflow-hidden rounded-3xl bg-white shadow-sm">
      <img
        src={image}
        alt={article.title}
        className="h-[260px] w-full object-cover sm:h-[380px] lg:h-[480px]"
      />
    </div>
  )
}

function ArticleContent({ article }) {
  const content = article.content || article.body || article.description || ''

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
      <div
        className="
          prose prose-slate max-w-none
          prose-headings:font-black prose-headings:text-slate-900
          prose-h2:mt-10 prose-h2:text-2xl
          prose-h3:mt-8 prose-h3:text-xl
          prose-p:leading-9 prose-p:text-slate-700
          prose-a:font-bold prose-a:text-blue-600
          prose-img:rounded-2xl
          prose-blockquote:border-r-4 prose-blockquote:border-l-0
          prose-blockquote:border-blue-500 prose-blockquote:bg-blue-50
          prose-blockquote:px-5 prose-blockquote:py-3
          prose-ul:leading-9 prose-ol:leading-9
        "
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </section>
  )
}

function AuthorBox({ author }) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <img
          src={author.avatar || author.image || FALLBACK_IMAGE}
          alt={author.full_name || author.username || 'نویسنده'}
          className="h-20 w-20 rounded-3xl object-cover"
        />

        <div>
          <span className="text-sm font-bold text-blue-600">درباره نویسنده</span>

          <h2 className="mt-2 text-xl font-black text-slate-900">
            {author.full_name || author.username}
          </h2>

          {author.bio && (
            <p className="mt-3 leading-8 text-slate-600">
              {author.bio}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

function ArticleSidebar({ article, relatedArticles }) {
  return (
    <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
      <ArticleInfoCard article={article} />

      {Array.isArray(article.tags) && article.tags.length > 0 && (
        <ArticleTags tags={article.tags} />
      )}

      {relatedArticles.length > 0 && (
        <RelatedArticles articles={relatedArticles} />
      )}
    </aside>
  )
}

function ArticleInfoCard({ article }) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-black text-slate-900">اطلاعات مقاله</h2>

      <div className="mt-5 space-y-4 text-sm">
        {article.category && (
          <InfoRow label="دسته‌بندی" value={article.category.name} />
        )}

        {article.reading_time && (
          <InfoRow
            label="زمان مطالعه"
            value={`${article.reading_time.toLocaleString('fa-IR')} دقیقه`}
          />
        )}

        {typeof article.views_count === 'number' && (
          <InfoRow
            label="بازدید"
            value={article.views_count.toLocaleString('fa-IR')}
          />
        )}

        {article.published_at && (
          <InfoRow
            label="انتشار"
            value={new Intl.DateTimeFormat('fa-IR').format(
              new Date(article.published_at)
            )}
          />
        )}
      </div>
    </section>
  )
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0">
      <span className="text-slate-500">{label}</span>
      <strong className="font-bold text-slate-800">{value}</strong>
    </div>
  )
}

function ArticleTags({ tags }) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-black text-slate-900">برچسب‌ها</h2>

      <div className="mt-4 flex flex-wrap gap-2">
        {tags.map(tag => (
          <Link
            key={tag.id ?? tag.slug ?? tag.name}
            to={`/articles?tag=${encodeURIComponent(tag.slug || tag.name)}`}
            className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
          >
            #{tag.name}
          </Link>
        ))}
      </div>
    </section>
  )
}

function RelatedArticles({ articles }) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-black text-slate-900">مقالات مرتبط</h2>

      <div className="mt-5 space-y-4">
        {articles.map(article => (
          <Link
            key={article.id ?? article.slug}
            to={`/articles/${encodeURIComponent(article.slug)}`}
            className="group block"
          >
            <div className="flex gap-3">
              <img
                src={
                  article.thumbnail ||
                  article.cover_image ||
                  article.image ||
                  FALLBACK_IMAGE
                }
                alt={article.title}
                className="h-20 w-24 rounded-2xl object-cover"
              />

              <div className="min-w-0 flex-1">
                <h3 className="line-clamp-2 text-sm font-bold leading-6 text-slate-800 transition-colors group-hover:text-blue-700">
                  {article.title}
                </h3>

                {article.published_at && (
                  <p className="mt-2 text-xs text-slate-400">
                    {new Intl.DateTimeFormat('fa-IR').format(
                      new Date(article.published_at)
                    )}
                  </p>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

function ArticleDetailSkeleton() {
  return (
    <main dir="rtl" className="bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="animate-pulse rounded-3xl bg-white p-8 shadow-sm">
          <div className="h-8 w-32 rounded-full bg-slate-200" />
          <div className="mt-8 h-10 w-3/4 rounded bg-slate-200" />
          <div className="mt-4 h-10 w-1/2 rounded bg-slate-200" />
          <div className="mt-6 h-5 w-full rounded bg-slate-100" />
          <div className="mt-3 h-5 w-2/3 rounded bg-slate-100" />
        </div>

        <div className="mt-8 h-[420px] animate-pulse rounded-3xl bg-slate-200" />

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
          <div className="h-[600px] animate-pulse rounded-3xl bg-white shadow-sm" />
          <div className="h-[360px] animate-pulse rounded-3xl bg-white shadow-sm" />
        </div>
      </div>
    </main>
  )
}

function ArticleDetailError({ message }) {
  return (
    <main dir="rtl" className="bg-slate-50 px-4 py-16">
      <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 text-center shadow-sm">
        <div className="text-5xl">⚠️</div>

        <h1 className="mt-5 text-2xl font-black text-slate-900">
          خطا در نمایش مقاله
        </h1>

        <p className="mt-3 leading-8 text-slate-600">{message}</p>

        <Link
          to="/articles"
          className="mt-6 inline-flex rounded-2xl bg-blue-600 px-6 py-3 font-bold text-white transition-colors hover:bg-blue-700"
        >
          بازگشت به مقالات
        </Link>
      </div>
    </main>
  )
}

function ArticleNotFound() {
  return (
    <main dir="rtl" className="bg-slate-50 px-4 py-16">
      <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 text-center shadow-sm">
        <div className="text-5xl">📭</div>

        <h1 className="mt-5 text-2xl font-black text-slate-900">
          مقاله پیدا نشد
        </h1>

        <p className="mt-3 text-slate-600">
          مقاله‌ای با این آدرس وجود ندارد یا حذف شده است.
        </p>

        <Link
          to="/articles"
          className="mt-6 inline-flex rounded-2xl bg-blue-600 px-6 py-3 font-bold text-white transition-colors hover:bg-blue-700"
        >
          مشاهده مقالات
        </Link>
      </div>
    </main>
  )
}
