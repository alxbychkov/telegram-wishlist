<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const authStore = useAuthStore();

onMounted(async () => {
  // Проверяем есть ли сохраненный токен
  if (authStore.token) {
    const success = await authStore.fetchUser();
    if (success) {
      router.push('/');
    }
  }
});

async function handleLogin() {
  // В production здесь будет initData из Telegram WebApp
  // Для разработки можем использовать mock данные

  // @ts-ignore - Telegram WebApp API
  if (window.Telegram?.WebApp?.initData) {
    // @ts-ignore
    const initData = window.Telegram.WebApp.initData;
    const success = await authStore.login(initData);

    if (success) {
      router.push('/');
    }
  } else if (import.meta.env.MODE === 'development') {
    // Mock данные для разработки
    console.warn(
      'Telegram WebApp not available. Using mock data for development.'
    );
    const mockInitData = ''; // Замените на реальные mock-данные
    const success = await authStore.login(mockInitData);

    if (success) {
      router.push('/');
    }
  } else {
    authStore.error = 'Приложение должно быть открыто через Telegram';
  }
}
</script>

<template>
  <div class="container">
    <div class="login-container">
      <div class="card login-card">
        <div class="login-icon">🎁</div>
        <h1 class="login-title">Wishlist</h1>
        <p class="login-description">
          Создавай списки подарков и делись ими с друзьями
        </p>

        <div v-if="authStore.isLoading" class="loading-overlay">
          <div class="spinner"></div>
        </div>

        <div v-else-if="authStore.error" class="form-error">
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

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-card {
  max-width: 400px;
  width: 100%;
  text-align: center;
}

.login-icon {
  font-size: 64px;
  margin-bottom: 24px;
}

.login-title {
  margin-bottom: 12px;
}

.login-description {
  margin-bottom: 32px;
}

.form-error {
  margin-bottom: 16px;
}
</style>
