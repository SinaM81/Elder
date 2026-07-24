import { Link } from 'react-router-dom'

export default function Games() {
  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 px-4 py-8">
      <section className="mx-auto max-w-6xl">
        <h1 className="mb-8 text-3xl font-black text-slate-900">بازی‌ها</h1>

        <article className="max-w-sm rounded-3xl bg-white p-6 shadow-xl">
          <h2 className="text-2xl font-black text-slate-900">بازی ۲۰۴۸</h2>

          <p className="mt-3 leading-8 text-slate-600">
            خانه‌های هم‌عدد را ترکیب کنید و به عدد ۲۰۴۸ برسید.
          </p>

          <Link
            to="/games/2048"
            className="
              mt-5 inline-flex min-h-12 items-center justify-center
              rounded-2xl bg-blue-600 px-6 py-3
              font-bold text-white transition hover:bg-blue-700
            "
          >
            شروع بازی
          </Link>
        </article>
      </section>
    </main>
  )
}
