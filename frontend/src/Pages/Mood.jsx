import { useState } from 'react';
import MoodForm from '../component/mood/MoodForm';
import MoodHistory from '../component/mood/MoodHistory.jsx';


export default function Mood() {
  const [activeTab, setActiveTab] = useState('form');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSuccess = () => {
    setRefreshKey((prev) => prev + 1);
    setActiveTab('history');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8" dir="rtl">
      <h2 className="text-3xl font-bold text-[var(--color-text)] mb-2">
        📝 ثبت حال روزانه
      </h2>
      <p className="text-[var(--color-text-light)] mb-8 text-lg">
        هر روز حالتان را ثبت کنید تا روند سلامت روانتان را ببینید
      </p>

      {/* تب‌ها */}
      <div className="flex gap-4 mb-8">
        <button
          onClick={() => setActiveTab('form')}
          className={`px-6 py-3 rounded-xl text-lg font-bold transition-all ${
            activeTab === 'form'
              ? 'bg-[var(--color-primary)] text-white shadow-lg'
              : 'bg-white text-[var(--color-text)] border-2 border-[var(--color-border)] hover:border-[var(--color-primary)]'
          }`}
        >
          ✏️ ثبت جدید
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-6 py-3 rounded-xl text-lg font-bold transition-all ${
            activeTab === 'history'
              ? 'bg-[var(--color-primary)] text-white shadow-lg'
              : 'bg-white text-[var(--color-text)] border-2 border-[var(--color-border)] hover:border-[var(--color-primary)]'
          }`}
        >
          📋 تاریخچه
        </button>
      </div>

      {/* محتوا */}
      {activeTab === 'form' && <MoodForm onSuccess={handleSuccess} />}
      {activeTab === 'history' && <MoodHistory key={refreshKey} />}
    </div>
  );
}
