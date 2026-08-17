import api from './api'

const authService = {
  login: async (phone, password) => {
    const res = await api.post('/accounts/login/', { phone, password })

    localStorage.setItem('access_token', res.data.tokens.access)
    localStorage.setItem('refresh_token', res.data.tokens.refresh)

    return res.data
  },

  register: async data => {
    const res = await api.post('/accounts/register/', {
      phone: data.phone,
      display_name: data.display_name,
      password: data.password,
      password_confirm: data.password_confirm,
    })

    localStorage.setItem('access_token', res.data.tokens.access)
    localStorage.setItem('refresh_token', res.data.tokens.refresh)

    return res.data
  },

  getCurrentUser: async () => {
    const res = await api.get('/accounts/me/')
    return res.data
  },
  // دریافت اطلاعات کامل پروفایل (شامل سلامت و مخاطب اضطراری)
  getProfileDetails: async () => {
    const res = await api.get('/accounts/profile-details/') // یا هر endpointی که در بک‌اند داری
    return res.data
  },

  // ثبت یا به‌روزرسانی اطلاعات سلامت
  saveHealthProfile: async data => {
    const res = await api.post('/accounts/health-profile/', data)
    return res.data
  },

  // بار اول ایجاد و در دفعات بعد ویرایش همان مخاطب
  saveEmergencyContact: async (data, contactId = null) => {
    const res = contactId
      ? await api.put(`/accounts/emergency-contacts/${contactId}/`, data)
      : await api.post('/accounts/emergency-contacts/', data)

    return res.data
  },

  logout: async () => {
    const refresh = localStorage.getItem('refresh_token')

    try {
      if (refresh) {
        await api.post('/accounts/logout/', { refresh })
      }
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
    }
  },

  isLoggedIn: () => Boolean(localStorage.getItem('access_token')),
}

export default authService
