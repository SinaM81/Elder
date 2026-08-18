import { Trophy } from 'lucide-react'
import Leaderboard from '../component/Games/Leaderboard'

export default function LeaderboardPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 px-4 py-8 sm:py-12">
      <section className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 shadow-sm">
            <Trophy className="h-7 w-7" strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900">جدول برترین‌ها</h1>
            <p className="mt-1 text-sm text-slate-500">رتبه‌بندی بهترین امتیازهای بازی ۲۰۴۸</p>
          </div>
        </div>

        <section className="rounded-3xl bg-white p-5 shadow-xl sm:p-8">
          <Leaderboard />
        </section>
      </section>
    </main>
  )
}
