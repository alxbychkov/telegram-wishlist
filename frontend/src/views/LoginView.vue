<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { telegram } from '../utils/telegram'
import { useLocale } from '../composables/useLocale'
import { getMockInitData } from '../utils/telegram-mock'
import SplashScreen from '../components/common/SplashScreen.vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const { t } = useLocale()

const isLoading = ref(true)
const error = ref<string | null>(null)

onMounted(async () => {
  console.log('login mounted')
  // Небольшая задержка для показа splash screen
  await new Promise(resolve => setTimeout(resolve, 800))
  
  // Проверяем есть ли сохраненный токен
  if (authStore.token) {
    const success = await authStore.fetchUser()
    if (success) {
      const redirect = route.query.redirect as string || '/home'
      router.push(redirect)
      return
    }
  }

  // Автоматически пробуем авторизоваться
  await autoLogin()
})

async function autoLogin() {
  try {
    let initData: string

    if (telegram.isInTelegram) {
      // Production: используем реальные данные из Telegram
      initData = telegram.initData
      
      if (!initData) {
        throw new Error('Не удалось получить данные из Telegram')
      }
    } else {
      // Development: используем mock данные
      initData = getMockInitData()
      console.log('🛠 Using mock initData for development')
    }

    const success = await authStore.login(initData)

    if (success) {
      telegram.notificationOccurred('success')
      const redirect = route.query.redirect as string || '/home'
      router.push(redirect)
    } else {
      throw new Error(t(`auth.${authStore.error}`))
    }
  } catch (err: any) {
    console.error('Auto login error:', err)
    error.value = err.message || t('auth.autoLoginError')
    telegram.notificationOccurred('error')
    isLoading.value = false
  }
}

async function retryLogin() {
  error.value = null
  isLoading.value = true
  await autoLogin()
}
</script>

<template>
  <div>
    <!-- Показываем splash screen пока загружаемся -->
    <SplashScreen v-if="isLoading" />
    
    <!-- Показываем ошибку если что-то пошло не так -->
    <div v-else-if="error" class="error-screen">
      <div class="error-content">
        <div class="error-icon">⚠️</div>
        <h2 class="error-title">{{ $t('auth.loginError') }}</h2>
        <p class="error-message">{{ error }}</p>
        
        <button class="btn btn-primary btn-block" @click="retryLogin">
          {{ $t('auth.retry') }}
        </button>
        
        <p class="error-hint">{{ $t('auth.errorHint') }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.error-screen {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-lg);
}

.error-content {
  max-width: 400px;
  width: 100%;
  text-align: center;
}

.error-icon {
  font-size: 64px;
  margin-bottom: var(--spacing-lg);
}

.error-title {
  font-size: 24px;
  font-weight: 600;
  margin: 0 0 var(--spacing-md) 0;
  color: var(--tg-theme-button-text-color);
}

.error-message {
  color: var(--tg-theme-hint-color);
  margin: 0 0 var(--spacing-xl) 0;
  line-height: 1.5;
}

.error-hint {
  margin-top: var(--spacing-md);
  font-size: 13px;
  color: var(--tg-theme-hint-color);
  opacity: 0.7;
}
</style>