import api from './api'

const TESTS_ENDPOINT = '/psychological/tests/'

function normalizeListResponse(data) {
  if (Array.isArray(data)) {
    return data
  }

  if (Array.isArray(data?.results)) {
    return data.results
  }

  return []
}

function getErrorMessage(error, fallbackMessage) {
  const data = error.response?.data

  if (typeof data === 'string') {
    return data
  }

  if (data?.detail) {
    return data.detail
  }

  if (data?.message) {
    return data.message
  }

  if (data?.error) {
    return data.error
  }

  return fallbackMessage
}

export async function getTests() {
  try {
    const response = await api.get(TESTS_ENDPOINT)
    return normalizeListResponse(response.data)
  } catch (error) {
    throw new Error(getErrorMessage(error, 'دریافت فهرست تست‌ها با مشکل مواجه شد.'))
  }
}

export async function getTestBySlug(slug) {
  if (!slug) {
    throw new Error('شناسه تست مشخص نشده است.')
  }

  try {
    const response = await api.get(`${TESTS_ENDPOINT}${encodeURIComponent(slug)}/`)

    return response.data
  } catch (error) {
    throw new Error(getErrorMessage(error, 'دریافت اطلاعات تست با مشکل مواجه شد.'))
  }
}

export async function getTestResults() {
  try {
    const response = await api.get('/psychological/results/')
    return normalizeListResponse(response.data)
  } catch (error) {
    throw new Error(getErrorMessage(error, 'دریافت نتایج تست‌ها با مشکل مواجه شد.'))
  }
}

export const submitTest = async payload => {
  try {
    const response = await api.post('/psychological/submit/', payload)

    return response.data
  } catch (error) {
    throw new Error(getErrorMessage(error, 'ثبت پاسخ‌های تست با مشکل مواجه شد.'))
  }
}
