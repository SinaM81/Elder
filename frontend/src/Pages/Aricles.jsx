import CategoriesSection from "../component/articles/CategoriesSection"

export default function Articles() {
  return (
    <main className="space-y-12" dir="rtl">
      <ArticlesHero />

      <CategoriesSection />
    </main>
  )
}

function ArticlesHero() {
  return (
    <section
      className="
        relative overflow-hidden rounded-3xl
        bg-gradient-to-l from-blue-600 to-cyan-500
        px-6 py-10 text-white md:px-10 md:py-14
      "
    >
      <div
        aria-hidden="true"
        className="
          absolute -left-16 -top-20 h-56 w-56
          rounded-full bg-white/10
        "
      />

      <div
        aria-hidden="true"
        className="
          absolute -bottom-20 right-1/3 h-44 w-44
          rounded-full bg-white/10
        "
      />

      <div className="relative max-w-2xl">
        <span className="inline-block rounded-full bg-white/15 px-4 py-2 text-sm">
          مطالب آموزشی و تخصصی
        </span>

        <h1 className="mt-5 text-3xl font-black leading-relaxed md:text-4xl">
          مقالات سلامت و سبک زندگی
        </h1>

        <p className="mt-4 leading-8 text-blue-50">
          با انتخاب دسته‌بندی موردنظر، مقاله‌های آموزشی مرتبط را مطالعه کنید.
        </p>
      </div>
    </section>
  )
}
