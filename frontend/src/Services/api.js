// src/Services/api.js

import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

let refreshPromise = null

api.interceptors.request.use(
  config => {
    const accessToken = localStorage.getItem('access_token')

    if (accessToken) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${accessToken}`
    }

    return config
  },
  error => Promise.reject(error)
)

api.interceptors.response.use(
  response => response,

  async error => {
    const originalRequest = error.config
    const status = error.response?.status

    if (!originalRequest || status !== 401) {
      return Promise.reject(error)
    }

    // جلوگیری از refresh شدن مجدد خود endpoint مربوط به refresh
    if (originalRequest.url?.includes('/accounts/token/refresh/')) {
      clearTokensAndRedirect()
      return Promise.reject(error)
    }

    // این درخواست قبلاً retry شده است
    if (originalRequest._retry) {
      clearTokensAndRedirect()
      return Promise.reject(error)
    }

    const refreshToken = localStorage.getItem('refresh_token')

    if (!refreshToken) {
      clearTokensAndRedirect()
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      // اگر چند درخواست هم‌زمان 401 بگیرند،
      // فقط یک درخواست refresh ارسال می‌شود.
      if (!refreshPromise) {
        refreshPromise = refreshClient
          .post('/accounts/token/refresh/', {
            refresh: refreshToken,
          })
          .then(response => {
            const newAccessToken = response.data.access

            if (!newAccessToken) {
              throw new Error('Access token was not returned.')
            }

            localStorage.setItem('access_token', newAccessToken)

            // در صورت فعال بودن ROTATE_REFRESH_TOKENS در Django
            if (response.data.refresh) {
              localStorage.setItem(
                'refresh_token',
                response.data.refresh
              )
            }

            return newAccessToken
          })
          .finally(() => {
            refreshPromise = null
          })
      }

      const newAccessToken = await refreshPromise

      originalRequest.headers = originalRequest.headers || {}
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

      return api(originalRequest)
    } catch (refreshError) {
      clearTokensAndRedirect()
      return Promise.reject(refreshError)
    }
  }
)

function clearTokensAndRedirect() {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')

  if (window.location.pathname !== '/login') {
    window.location.replace('/login')
  }
}

export default api
