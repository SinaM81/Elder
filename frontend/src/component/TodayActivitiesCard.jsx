import React, { useEffect, useState } from 'react'
import { Check, Loader2, BrainCircuit, Gamepad2, BookOpen, Sun } from 'lucide-react'
import api from '../Services/api'

const DEFAULT_ACTIVITIES = [
  {
    key: 'mood',
    title: 'ثبت حال روزانه',
    reset_cycle: 'daily',
    icon: Sun,
    iconColor: 'text-orange-500',
    iconBg: 'bg-orange-50',
  },
  {
    key: 'article',
    title: 'مطالعه یک مقاله',
    reset_cycle: 'daily',
    icon: BookOpen,
    iconColor: 'text-blue-500',
    iconBg: 'bg-blue-50',
  },
  {
    key: 'game',
    title: 'انجام بازی فکری',
    reset_cycle: 'daily',
    icon: Gamepad2,
    iconColor: 'text-purple-500',
    iconBg: 'bg-purple-50',
  },
  {
    key: 'gds',
    title: 'انجام تست GDS',
    reset_cycle: 'weekly',
    icon: BrainCircuit,
    iconColor: 'text-emerald-500',
    iconBg: 'bg-emerald-50',
  },
]

const TodayActivitiesCard = () => {
  const [data, setData] = useState({
    completed_count: 0,
    total_count: 4,
    activities: [],
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchStatus = async () => {
    try {
      setError('')

      const response = await api.get('/accounts/activity/status/')

      setData({
        completed_count: response.data?.completed_count ?? 0,
        total_count: response.data?.total_count ?? 4,
        activities: response.data?.activities ?? response.data?.items ?? [],
      })
    } catch (requestError) {
      console.error('Activity status error:', requestError)
      setError('دریافت وضعیت فعالیت‌ها انجام نشد.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStatus()
  }, [])

  const activities = DEFAULT_ACTIVITIES.map(activity => {
    const serverItem = data.activities.find(item => item.key === activity.key)

    return {
      ...activity,
      ...serverItem,
      done: Boolean(serverItem?.done),
    }
  })

  const completedCount = activities.filter(item => item.done).length
  const totalCount = activities.length
  const percentage = Math.round((completedCount / totalCount) * 100)

  if (loading) {
    return (
      <div className="flex min-h-[360px] items-center justify-center rounded-3xl border border-gray-100 bg-white">
        <Loader2 size={28} className="animate-spin text-blue-500" />
      </div>
    )
  }

  return (
    <div
      dir="rtl"
      className="rounded-3xl border border-gray-100 bg-white p-5 shadow-lg shadow-blue-900/5"
    >
      {/* وضعیت پیشرفت */}
      <div className="mb-5 flex items-center gap-4 rounded-2xl bg-gray-50 p-4">
        <div className="relative h-20 w-20 shrink-0">
          <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
            <path
              d="M18 2.0845a15.9155 15.9155 0 0 1 0 31.831a15.9155 15.9155 0 0 1 0-31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              className="text-gray-200"
            />

            <path
              d="M18 2.0845a15.9155 15.9155 0 0 1 0 31.831a15.9155 15.9155 0 0 1 0-31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={`${percentage}, 100`}
              className="text-blue-600 transition-all duration-500"
            />
          </svg>

          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-extrabold text-blue-700">{percentage}%</span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold text-gray-800">مسیر تندرستی</h3>

          <p className="mt-1 text-xs text-gray-500">
            {completedCount} فعالیت از {totalCount} فعالیت انجام شده
          </p>
        </div>
      </div>

      {/* وضعیت چهار فعالیت؛ ثبت آن‌ها فقط از طریق انجام واقعی فعالیت است. */}
      <div className="space-y-3">
        {activities.map(item => {
          const Icon = item.icon

          return (
            <div
              key={item.key}
              className={`flex min-h-[64px] items-center gap-3 rounded-2xl border px-3 py-2 transition-colors ${
                item.done ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-white'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.iconBg} ${item.iconColor}`}
              >
                <Icon size={21} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-gray-700">{item.title}</p>

                <p className="mt-1 text-[11px] text-gray-400">
                  {item.reset_cycle === 'weekly' ? 'فعالیت هفتگی' : 'فعالیت روزانه'}
                </p>
              </div>

              <div
                role="status"
                aria-label={item.done ? `${item.title} انجام شده` : `${item.title} انجام نشده`}
                className={`flex min-h-11 shrink-0 items-center justify-center rounded-full border-2 px-3 text-xs font-bold ${
                  item.done
                    ? 'border-green-600 bg-green-600 text-white'
                    : 'border-gray-200 bg-gray-50 text-gray-400'
                }`}
              >
                {item.done ? (
                  <>
                    <Check size={18} strokeWidth={3} className="ml-1" />
                    انجام شد
                  </>
                ) : (
                  'انجام نشده'
                )}
              </div>
            </div>
          )
        })}
      </div>

      {error && <p className="mt-3 text-center text-xs text-red-600">{error}</p>}
    </div>
  )
}

export default TodayActivitiesCard
