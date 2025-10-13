<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { telegram } from '../utils/telegram';

const router = useRouter();
const authStore = useAuthStore();

const user = computed(() => authStore.user);

function handleLogout() {
  telegram.impactOccurred('medium');
  authStore.logout();
  router.push('/login');
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <h1 class="page-title">Профиль</h1>
    </div>

    <div class="page-content">
      <div class="profile-card">
        <div class="profile-avatar">
          <img v-if="user?.photoUrl" :src="user?.photoUrl" alt="avatar" />
          <span v-else class="profile-avatar-icon">👤</span>
        </div>
        <div class="profile-info">
          <h2 class="profile-name">{{ user?.firstName || 'Пользователь' }}</h2>
          <p class="profile-username" v-if="user?.username">
            @{{ user.username }}
          </p>
          <p class="profile-id">ID: {{ user?.telegramId }}</p>
        </div>
      </div>

      <div class="profile-section">
        <h3 class="section-title">Настройки</h3>
        <div class="setting-item">
          <span>🔔 Уведомления</span>
          <span class="coming-soon-badge">Скоро</span>
        </div>
        <div class="setting-item">
          <span>🌍 Язык</span>
          <span class="coming-soon-badge">Скоро</span>
        </div>
        <div class="setting-item">
          <span>🎨 Тема</span>
          <span class="coming-soon-badge">Скоро</span>
        </div>
      </div>

      <div class="profile-section">
        <h3 class="section-title">О приложении</h3>
        <div class="info-item">
          <span>Версия</span>
          <span>1.0.0</span>
        </div>
      </div>

      <button class="btn btn-danger btn-block" @click="handleLogout">
        Выйти
      </button>
    </div>
  </div>
</template>

<style scoped>
.profile-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--spacing-xl);
  background-color: var(--tg-theme-secondary-bg-color);
  border-radius: var(--border-radius);
  margin-bottom: var(--spacing-lg);
}

.profile-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: var(--tg-theme-button-color);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: var(--spacing-md);
  overflow: hidden;
  padding: 2px;
}

.profile-avatar img {
  border-radius: 50%;
  width: 100%;
  height: auto;
}

.profile-avatar-icon {
  font-size: 40px;
}

.profile-info {
  text-align: center;
}

.profile-name {
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 4px 0;
}

.profile-username {
  color: var(--tg-theme-link-color);
  margin: 0 0 4px 0;
  font-size: 14px;
}

.profile-id {
  color: var(--tg-theme-hint-color);
  font-size: 12px;
  margin: 0;
}

.profile-section {
  margin-bottom: var(--spacing-xl);
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--tg-theme-hint-color);
  text-transform: uppercase;
  margin-bottom: var(--spacing-sm);
  letter-spacing: 0.5px;
}

.setting-item,
.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-md);
  background-color: var(--tg-theme-secondary-bg-color);
  border-radius: var(--border-radius-sm);
  margin-bottom: var(--spacing-xs);
}

.coming-soon-badge {
  font-size: 11px;
  padding: 4px 8px;
  background-color: var(--tg-theme-button-color);
  color: var(--tg-theme-button-text-color);
  border-radius: 4px;
  font-weight: 500;
}

.info-item span:last-child {
  color: var(--tg-theme-hint-color);
  font-size: 14px;
}
</style>
