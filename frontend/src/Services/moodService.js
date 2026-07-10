import api from './api'

const moodService = {
  // لیست ثبت‌های حال
  getEntries: (params = {}) => api.get('/mood/entries/', {params}),

  // جزئیات یک ثبت
  getEntry: id => api.get(`/mood/entries/${id}/`),

  // ثبت حال جدید
  createEntry: data => api.post('/mood/entries/', data),

  // ویرایش
  updateEntry: (id, data) => api.put(`/mood/entries/${id}/`, data),

  // حذف
  deleteEntry: id => api.delete(`/mood/entries/${id}/`),

  // لیست فعالیت‌ها
  getActivities: () => api.get('/mood/activities/'),

  // خلاصه هفتگی
  getWeeklySummary: () => api.get('/mood/weekly-summary/'),

  // ثبت افکار
  createThought: data => api.post('/mood/thoughts/', data),
  getThoughts: () => api.get('/mood/thoughts/'),
}

export default moodService
