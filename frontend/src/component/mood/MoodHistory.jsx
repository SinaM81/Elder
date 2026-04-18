import { useState, useEffect } from 'react';
import moodService from '../../Services/moodService';
import { toJalali } from '../../utils/dateUtils';

const MOOD_EMOJIS = {
  1: '😢', 2: '😟', 3: '😐', 4: '😊', 5: '😄',
};

export default function MoodHistory() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    moodService.getEntries()
      .then((res) => setEntries(res.data))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-center py-12">
        <span className="text-4xl animate-pulse">⏳</span>
        <p className="text-lg text-[var(--color-text-light)] mt-4">در حال بارگذاری...</p>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-2xl shadow-lg">
        <span className="text-6xl">📭</span>
        <p className="text-xl text-[var(--color-text)] mt-4 font-bold">
          هنوز ثبتی ندارید
        </p>
        <p className="text-[var(--color-text-light)] mt-2">
          اولین حال خود را ثبت کنید!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {entries.map((entry) => (
        <div
          key={entry.id}
          className="bg-white rounded-2xl shadow-sm border border-[var(--color-border)] p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-4xl">
                {MOOD_EMOJIS[entry.mood_score] || '😐'}
              </span>
              <div>
                <p className="text-lg font-bold text-[var(--color-text)]">
                  {entry.mood_display}
                </p>
                <p className="text-[var(--color-text-light)]">
                  {toJalali(entry.created_at)}
                </p>
              </div>
            </div>
          </div>
          {entry.note && (
            <p className="mt-4 text-[var(--color-text)] bg-gray-50 rounded-xl p-4">
              {entry.note}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
