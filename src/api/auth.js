import api from './axios'

export const authApi = {
  login(credentials) {
    return api.post('/auth/login', credentials)
  },

  register(userData) {
    return api.post('/auth/register', userData)
  },

  forgotPassword(email) {
    return api.post('/auth/forgot-password', { email })
  },

  resetPassword(payload) {
    // payload: { token, newPassword }
    return api.post('/auth/reset-password', payload)
  },
}