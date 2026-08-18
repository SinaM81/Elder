import { useEffect, useState } from 'react'
import { Crown, Loader2, Medal } from 'lucide-react'
import { get2048Leaderboard } from '../../Services/gameApi'

export default function Leaderboard() {
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const data = await get2048Leaderboard()
        setPlayers(Array.isArray(data) ? data : [])
      } catch {
        setError('دریافت جدول امتیازات انجام نشد.')
      } finally {
        setLoading(false)
      }
    }

    fetchLeaderboard()
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-40 items-center justify-center text-blue-600">
        <Loader2 className="h-8 w-8 animate-spin" aria-label="در حال دریافت امتیازات" />
      </div>
    )
  }

  if (error) {
    return <p className="rounded-2xl bg-red-50 px-4 py-5 text-center text-red-700">{error}</p>
  }

  if (players.length === 0) {
    return (
      <p className="rounded-2xl bg-slate-50 px-4 py-5 text-center text-slate-500">
        هنوز امتیازی ثبت نشده است. اولین نفر باشید!
      </p>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100">
      <div className="grid grid-cols-[4rem_1fr_7rem] gap-3 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-500">
        <span>رتبه</span>
        <span>بازیکن</span>
        <span className="text-left">امتیاز</span>
      </div>
      <div className="divide-y divide-slate-100">
        {players.map(player => (
          <div
            key={`${player.rank}-${player.display_name}`}
            className={`grid grid-cols-[4rem_1fr_7rem] items-center gap-3 px-4 py-4 ${
              player.rank <= 3 ? 'bg-amber-50/40' : 'bg-white'
            }`}
          >
            <span className="flex items-center gap-1 font-black text-slate-700">
              {player.rank === 1 ? (
                <Crown className="h-5 w-5 text-amber-500" />
              ) : player.rank <= 3 ? (
                <Medal className="h-5 w-5 text-slate-400" />
              ) : null}
              {player.rank}
            </span>
            <span className="truncate font-bold text-slate-800">
              {player.display_name || 'کاربر'}
            </span>
            <span className="text-left font-black text-blue-700">
              {player.score.toLocaleString('fa-IR')}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
