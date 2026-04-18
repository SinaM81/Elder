import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import moodService from '../../Services/moodService';
import { toJalali } from '../../utils/dateUtils';

const MOOD_OPTIONS = [
  { score: 1, emoji: '😢', label: 'خیلی بد' },
  { score: 2, emoji: '😟', label: 'بد' },
  { score: 3, emoji: '😐', label: 'معمولی' },
  { score: 4, emoji: '😊', label: 'خوب' },
  { score: 5, emoji: '😄', label: 'عالی' },
];

const SLEEP_OPTIONS = [
  { value: 1, label: 'خیلی بد' },
  { value: 2, label: 'بد' },
  { value: 3, label: 'معمولی' },
  { value: 4, label: 'خوب' },
  { value: 5, label: 'عالی' },
];

const ENERGY_OPTIONS = [
  { value: 1, label: 'خیلی کم' },
  { value: 2, label: 'کم' },
  { value: 3, label: 'متوسط' },
  { value: 4, label: 'زیاد' },
  { value: 5, label: 'خیلی زیاد' },
];

const ANXIETY_OPTIONS = [
  { value: 1, label: 'بدون اضطراب' },
  { value: 2, label: 'کم' },
  { value: 3, label: 'متوسط' },
  { value: 4, label: 'زیاد' },
  { value: 5, label: 'خیلی زیاد' },
];

export default function MoodForm({ onSuccess }) {
  const [formData, setFormData] = useState({
    mood_score: null,
    note: '',
    activity_ids: [],
    sleep_quality: null,
    energy_level: null,
    anxiety_level: null,
    date: new Date().toISOString().split('T')[0],
  });

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);

  useEffect(() => {
    moodService.getActivities()
      .then((res) => setActivities(res.data))
      .catch(() => setActivities([]));
  }, []);

  const handleMoodSelect = (score) => {
    setFormData((prev) => ({ ...prev, mood_score: score }));
  };

  const toggleActivity = (id) => {
    setFormData((prev) => ({
      ...prev,
      activity_ids: prev.activity_ids.includes(id)
        ? prev.activity_ids.filter((a) => a !== id)
        : [...prev.activity_ids, id],
    }));
  };

  const handleSubmit = async () => {
    if (!formData.mood_score) {
      setError('لطفاً حال خود را انتخاب کنید');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await moodService.createEntry(formData);
      setFormData({
        mood_score: null,
        note: '',
        activity_ids: [],
        sleep_quality: null,
        energy_level: null,
        anxiety_level: null,
        date: new Date().toISOString().split('T')[0],
      });
      setStep(1);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.detail || 'خطا در ثبت اطلاعات');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      {/* Progress bar */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex-1 flex items-center gap-2">
            <div
              className={`h-2 flex-1 rounded-full transition-all ${
                step >= s ? 'bg-[var(--color-primary)]' : 'bg-gray-200'
              }`}
            />
          </div>
        ))}
        <span className="text-sm text-[var(--color-text-light)] mr-2">
          مرحله {step} از ۳
        </span>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-lg">
          {error}
        </div>
      )}

      {/* مرحله ۱: انتخاب حال */}
      {step === 1 && (
        <div>
          <h3 className="text-xl font-bold text-[var(--color-text)] mb-6">
            امروز حالتان چطور است؟
          </h3>
          <div className="flex justify-center gap-4 mb-8">
            {MOOD_OPTIONS.map((mood) => (
              <button
                key={mood.score}
                onClick={() => handleMoodSelect(mood.score)}
                className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all hover:scale-105 ${
                  formData.mood_score === mood.score
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)] shadow-md'
                    : 'border-gray-200 hover:border-[var(--color-primary)]'
                }`}
              >
                <span className="text-5xl">{mood.emoji}</span>
                <span className="text-base font-bold text-[var(--color-text)]">
                  {mood.label}
                </span>
              </button>
            ))}
          </div>

          {/* تاریخ */}
          <div className="mb-6">
            <label className="block text-lg font-bold text-[var(--color-text)] mb-2">
              📅 تاریخ
            </label>
            <div className="w-full px-4 py-3 border-2 border-[var(--color-border)] rounded-xl text-lg bg-white text-right">
              {toJalali(new Date().toISOString())}
            </div>
          </div>

          <button
            onClick={() => formData.mood_score && setStep(2)}
            disabled={!formData.mood_score}
            className="btn btn-primary w-full text-xl py-4 disabled:opacity-50"
          >
            مرحله بعد ←
          </button>
        </div>
      )}

      {/* مرحله ۲: فعالیت‌ها و جزئیات */}
      {step === 2 && (
        <div>
          <h3 className="text-xl font-bold text-[var(--color-text)] mb-6">
            جزئیات بیشتر
          </h3>

          {/* فعالیت‌ها */}
          {activities.length > 0 && (
            <div className="mb-8">
              <label className="block text-lg font-bold text-[var(--color-text)] mb-3">
                🏃 فعالیت‌های امروز (اختیاری)
              </label>
              <div className="flex flex-wrap gap-3">
                {activities.map((act) => (
                  <button
                    key={act.id}
                    onClick={() => toggleActivity(act.id)}
                    className={`px-4 py-2 rounded-full border-2 text-base transition-all ${
                      formData.activity_ids.includes(act.id)
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                        : 'border-gray-200 hover:border-[var(--color-primary)] text-[var(--color-text)]'
                    }`}
                  >
                    {act.icon} {act.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* کیفیت خواب */}
          <RatingSelector
            label="😴 کیفیت خواب"
            options={SLEEP_OPTIONS}
            value={formData.sleep_quality}
            onChange={(v) => setFormData((prev) => ({ ...prev, sleep_quality: v }))}
          />

          {/* سطح انرژی */}
          <RatingSelector
            label="⚡ سطح انرژی"
            options={ENERGY_OPTIONS}
            value={formData.energy_level}
            onChange={(v) => setFormData((prev) => ({ ...prev, energy_level: v }))}
          />

          {/* سطح اضطراب */}
          <RatingSelector
            label="😰 سطح اضطراب"
            options={ANXIETY_OPTIONS}
            value={formData.anxiety_level}
            onChange={(v) => setFormData((prev) => ({ ...prev, anxiety_level: v }))}
          />

          <div className="flex gap-4 mt-6">
            <button
              onClick={() => setStep(1)}
              className="btn flex-1 text-lg py-4 bg-gray-100 text-[var(--color-text)] hover:bg-gray-200 rounded-xl"
            >
              → مرحله قبل
            </button>
            <button
              onClick={() => setStep(3)}
              className="btn btn-primary flex-1 text-lg py-4"
            >
              مرحله بعد ←
            </button>
          </div>
        </div>
      )}

      {/* مرحله ۳: یادداشت و ارسال */}
      {step === 3 && (
        <div>
          <h3 className="text-xl font-bold text-[var(--color-text)] mb-6">
            یادداشت
          </h3>

          <div className="mb-8">
            <label className="block text-lg font-bold text-[var(--color-text)] mb-2">
              📝 یادداشت (اختیاری)
            </label>
            <textarea
              value={formData.note}
              onChange={(e) => setFormData((prev) => ({ ...prev, note: e.target.value }))}
              placeholder="هر چیزی که می‌خواهید یادداشت کنید..."
              rows={4}
              className="w-full px-4 py-3 border-2 border-[var(--color-border)] rounded-xl text-lg focus:border-[var(--color-primary)] focus:outline-none resize-none"
            />
          </div>

          {/* خلاصه */}
          <div className="bg-[var(--color-primary-light)] rounded-xl p-6 mb-6">
            <h4 className="font-bold text-lg mb-3">خلاصه ثبت شما:</h4>
            <p className="text-lg">
              حال: {MOOD_OPTIONS.find((m) => m.score === formData.mood_score)?.emoji}{' '}
              {MOOD_OPTIONS.find((m) => m.score === formData.mood_score)?.label}
            </p>
            {formData.sleep_quality && (
              <p>خواب: {SLEEP_OPTIONS.find((s) => s.value === formData.sleep_quality)?.label}</p>
            )}
            {formData.energy_level && (
              <p>انرژی: {ENERGY_OPTIONS.find((e) => e.value === formData.energy_level)?.label}</p>
            )}
            {formData.anxiety_level && (
              <p>اضطراب: {ANXIETY_OPTIONS.find((a) => a.value === formData.anxiety_level)?.label}</p>
            )}
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => setStep(2)}
              className="btn flex-1 text-lg py-4 bg-gray-100 text-[var(--color-text)] hover:bg-gray-200 rounded-xl"
            >
              → مرحله قبل
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="btn btn-primary flex-1 text-xl py-4 disabled:opacity-50"
            >
              {loading ? '⏳ در حال ثبت...' : '✅ ثبت نهایی'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// کامپوننت انتخاب امتیاز
function RatingSelector({ label, options, value, onChange }) {
  return (
    <div className="mb-6">
      <label className="block text-lg font-bold text-[var(--color-text)] mb-3">
        {label}
      </label>
      <div className="flex gap-3">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`px-4 py-2 rounded-xl border-2 text-base transition-all ${
              value === opt.value
                ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                : 'border-gray-200 hover:border-[var(--color-primary)] text-[var(--color-text)]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

MoodForm.propTypes = {
  onSuccess: PropTypes.func.isRequired,
};

RatingSelector.propTypes = {
  label: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.number.isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
  value: PropTypes.number,
  onChange: PropTypes.func.isRequired,
};
