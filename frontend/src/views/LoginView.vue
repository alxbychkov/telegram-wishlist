<template>
  <div class="container">
    <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center;">
      <div class="card" style="max-width: 400px; width: 100%; text-align: center;">
        <div style="font-size: 64px; margin-bottom: 24px;">🎁</div>
        <h1 style="margin-bottom: 12px;">Wishlist</h1>
        <p class="text-hint" style="margin-bottom: 32px;">
          Создавай списки подарков и делись ими с друзьями
        </p>
        
        <div v-if="authStore.isLoading" class="loading-overlay">
          <div class="spinner"></div>
        </div>
        
        <div v-else-if="authStore.error" class="form-error" style="margin-bottom: 16px;">
          {{ authStore.error }}
        </div>
        
        <button 
          class="btn btn-primary btn-block btn-lg"
          @click="handleLogin"
          :disabled="authStore.isLoading"
        >
          Войти через Telegram
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

onMounted(async () => {
  // Проверяем есть ли сохраненный токен
  if (authStore.token) {
    const success = await authStore.fetchUser()
    if (success) {
      router.push('/')
    }
  }
})

async function handleLogin() {
  // В production здесь будет initData из Telegram WebApp
  // Для разработки можем использовать mock данные
  
  // @ts-ignore - Telegram WebApp API
  if (window.Telegram?.WebApp?.initData) {
    // @ts-ignore
    const initData = window.Telegram.WebApp.initData
    const success = await authStore.login(initData)
    
    if (success) {
      router.push('/')
    }
  } else {
    // Mock для разработки (удалить в продакшене)
    console.warn('Telegram WebApp not available. Using mock data for development.')
    authStore.error = 'Приложение должно быть открыто через Telegram'
  }
}
</script>