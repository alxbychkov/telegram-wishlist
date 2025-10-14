<script setup lang="ts">
import { ref, computed } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useRouter } from 'vue-router';
import {
  getMockInitData,
  switchMockUser,
  getCurrentMockUser,
} from '../../utils/telegram-mock';
import { telegram } from '../../utils/telegram';

const router = useRouter();
const authStore = useAuthStore();
const showDevTools = ref(!telegram.isInTelegram);
const currentMockUser = ref<ReturnType<typeof getCurrentMockUser> | undefined>(
  getCurrentMockUser()
);

const isDev = computed(() => import.meta.env.DEV);

async function handleMockLogin() {
  const initData = getMockInitData();
  const success = await authStore.login(initData);

  if (success) {
    console.log('✅ Mock login successful');
    showDevTools.value = false;
    router.push('/home');
  }
}

function handleSwitchUser() {
  currentMockUser.value = switchMockUser();
  console.log('🔄 Switched to:', currentMockUser.value);

  // Если был авторизован - перелогиниваемся
  if (authStore.isAuthenticated) {
    handleLogout();
    setTimeout(() => {
      handleMockLogin();
    }, 500);
  }
}

function handleLogout() {
  authStore.logout();
  router.push('/login');
  console.log('👋 Logged out');
}
</script>

<template>
  <div v-if="isDev && showDevTools" class="dev-tools">
    <div class="dev-tools-header">
      <span class="dev-tools-title">🛠 Dev Tools</span>
      <button class="dev-tools-toggle" @click="showDevTools = false">✕</button>
    </div>

    <div class="dev-tools-content">
      <div class="dev-tools-status">
        <span class="dev-tools-label">Режим:</span>
        <span class="dev-tools-value">{{
          telegram.isInTelegram ? 'Telegram WebApp' : 'Mock Mode'
        }}</span>
      </div>

      <div v-if="!telegram.isInTelegram" class="dev-tools-actions">
        <div class="dev-tools-user">
          <span class="dev-tools-label">Пользователь:</span>
          <span class="dev-tools-value"
            >{{ currentMockUser?.first_name }} (ID:
            {{ currentMockUser?.id }})</span
          >
        </div>

        <button
          class="btn btn-sm btn-secondary"
          @click="handleSwitchUser"
          style="display: none"
        >
          Сменить пользователя
        </button>

        <button
          v-if="authStore.isAuthenticated"
          class="btn btn-sm btn-danger"
          @click="handleLogout"
        >
          Logout
        </button>
        <button
          v-else
          class="btn btn-sm btn-primary"
          @click="handleMockLogin"
          :disabled="authStore.isLoading"
        >
          Mock Login
        </button>
      </div>
    </div>
  </div>

  <button
    v-else-if="isDev && !showDevTools"
    class="dev-tools-show-btn"
    @click="showDevTools = true"
  >
    🛠
  </button>
</template>

<style scoped>
.dev-tools {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background-color: rgba(0, 0, 0, 0.9);
  color: white;
  border-radius: var(--border-radius);
  box-shadow: var(--shadow-lg);
  z-index: 9999;
  min-width: 280px;
  max-width: 90vw;
}

.dev-tools-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-sm) var(--spacing-md);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.dev-tools-title {
  font-weight: 600;
  font-size: 14px;
}

.dev-tools-toggle {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  font-size: 18px;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dev-tools-content {
  padding: var(--spacing-md);
}

.dev-tools-status {
  display: none;
}
.dev-tools-status,
.dev-tools-user {
  margin-bottom: var(--spacing-sm);
  font-size: 13px;
}

.dev-tools-label {
  opacity: 0.7;
  margin-right: var(--spacing-xs);
}

.dev-tools-value {
  font-weight: 500;
}

.dev-tools-actions {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.dev-tools-show-btn {
  position: fixed;
  bottom: 80px;
  right: 20px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: rgba(0, 0, 0, 0.3);
  border: none;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
  box-shadow: var(--shadow-lg);
  z-index: 9999;
}
</style>
