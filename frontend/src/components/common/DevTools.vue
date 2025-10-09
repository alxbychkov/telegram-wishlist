<script setup lang="ts">
import { ref, computed } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useRouter } from 'vue-router';
import {
  getMockInitData,
  switchMockUser,
  isTelegramWebApp,
  MOCK_USERS,
} from '../../utils/telegram-mock';

const router = useRouter();
const authStore = useAuthStore();
const showDevTools = ref(!isTelegramWebApp());
const currentMockUser = ref(MOCK_USERS[0]);

const isDev = computed(() => import.meta.env.DEV);

async function handleMockLogin() {
  const initData = getMockInitData();
  const success = await authStore.login(initData);

  if (success) {
    showDevTools.value = false
    router.push('/');
  }
}

function handleSwitchUser() {
  currentMockUser.value = switchMockUser();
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
          isTelegramWebApp() ? 'Telegram WebApp' : 'Mock Mode'
        }}</span>
      </div>

      <div v-if="!isTelegramWebApp()" class="dev-tools-actions">
        <div class="dev-tools-user">
          <span class="dev-tools-label">Пользователь:</span>
          <span class="dev-tools-value"
            >{{ currentMockUser?.first_name }} (ID:
            {{ currentMockUser?.id }})</span
          >
        </div>

        <button class="btn btn-sm btn-secondary" @click="handleSwitchUser">
          Сменить пользователя
        </button>

        <button
          class="btn btn-sm btn-primary"
          @click="handleMockLogin"
          :disabled="authStore.isLoading"
        >
          Mock Login
        </button>

        <button
          v-if="authStore.isAuthenticated"
          class="btn btn-sm btn-danger"
          @click="authStore.logout"
        >
          Logout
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
  margin-top: var(--spacing-md);
}

.dev-tools-show-btn {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: rgba(0, 0, 0, 0.8);
  border: none;
  font-size: 24px;
  cursor: pointer;
  box-shadow: var(--shadow-lg);
  z-index: 9999;
}
</style>
