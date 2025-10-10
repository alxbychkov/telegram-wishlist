<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { telegram } from '../utils/telegram';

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
  let initData: string | null = null;

  if (telegram.isInTelegram) {
    initData = telegram.initData;
  } else {
    console.warn(
      'Telegram WebApp not available. Using mock data for development.'
    );
  }

  if (!initData) {
    authStore.error = 'Приложение должно быть открыто через Telegram';
    return;
  }

  const success = await authStore.login(initData);

  if (success) {
    telegram.impactOccurred();
    router.push('/');
  } else {
    telegram.notificationOccurred('error');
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
