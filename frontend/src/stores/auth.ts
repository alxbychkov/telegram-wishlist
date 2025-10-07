import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '../api/auth.api'
import type { User } from '../types'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const user = ref<User | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => !!token.value && !!user.value)

  async function login(initData: string) {
    isLoading.value = true
    error.value = null

    try {
      const response = await authApi.login(initData)
      
      token.value = response.token
      user.value = response.user
      
      localStorage.setItem('token', response.token)
      
      return true
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Ошибка авторизации'
      console.error('Login error:', err)
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function fetchUser() {
    if (!token.value) return false

    isLoading.value = true
    error.value = null

    try {
      const response = await authApi.getMe()
      user.value = response.user
      return true
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Ошибка загрузки пользователя'
      console.error('Fetch user error:', err)
      logout()
      return false
    } finally {
      isLoading.value = false
    }
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
  }

  return {
    token,
    user,
    isLoading,
    error,
    isAuthenticated,
    login,
    fetchUser,
    logout
  }
})