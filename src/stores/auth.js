import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/auth'

function parseJwt(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(base64))
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || null)
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))

  const isAuthenticated = computed(() => !!token.value)

  const isAdmin = computed(() => {
    if (!token.value) return false
    const payload = parseJwt(token.value)
    // Support both "ADMIN" role string and roles array
    const role = payload?.role || payload?.roles
    if (Array.isArray(role)) return role.includes('ADMIN')
    return role === 'ADMIN'
  })

  async function login(credentials) {
    const { data } = await authApi.login(credentials)
    token.value = data.token
    user.value = data.user ?? parseJwt(data.token)
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(user.value))
  }

  async function register(userData) {
    const { data } = await authApi.register(userData)
    token.value = data.token
    user.value = data.user ?? parseJwt(data.token)
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(user.value))
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return { token, user, isAuthenticated, isAdmin, login, register, logout }
})