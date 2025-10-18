<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useLocale } from '../composables/useLocale';
import { telegram } from '../utils/telegram';
import DonationModal from '../components/donation/DonationModal.vue';

const router = useRouter();
const authStore = useAuthStore();
const { t, currentLocale, availableLocales, setLocale } = useLocale();

const user = computed(() => authStore.user);
const showLanguageModal = ref(false);
const showDonationModal = ref(false);

function handleLogout() {
  telegram.impactOccurred('medium');
  authStore.logout();
  router.push('/login');
}

function handleLanguageSelect(locale: string) {
  telegram.impactOccurred('light');
  setLocale(locale);
  showLanguageModal.value = false;
  telegram.notificationOccurred('success');
}

function handleDonate() {
  telegram.impactOccurred('light');
  showDonationModal.value = true;
}

const currentLanguageName = computed(() => {
  const lang = availableLocales.find((l) => l.code === currentLocale.value);
  return lang ? `${lang.flag}` : currentLocale.value;
});
</script>

<template>
  <div class="page">
    <div class="page-content">
      <div class="profile-card">
        <div class="profile-avatar">
          <img v-if="user?.photoUrl" :src="user?.photoUrl" alt="avatar" />
          <span v-else class="profile-avatar-icon">👤</span>
        </div>
        <div class="profile-info">
          <h2 class="profile-name">
            {{ user?.firstName || t('profile.title') }}
          </h2>
          <p class="profile-username" v-if="user?.username">
            @{{ user.username }}
          </p>
          <p class="profile-id">ID: {{ user?.telegramId }}</p>
        </div>
      </div>

      <div class="profile-section">
        <h3 class="section-title">{{ t('profile.settings') }}</h3>

        <div class="setting-item" @click="showLanguageModal = true">
          <div class="setting-info">
            <span class="setting-label">{{ t('profile.language') }}</span>
            <span class="setting-description">{{
              t('profile.languageDescription')
            }}</span>
          </div>
          <div class="setting-value">
            <span class="current-value">{{ currentLanguageName }}</span>
            <span class="setting-arrow">›</span>
          </div>
        </div>

        <div class="setting-item disabled">
          <div class="setting-info">
            <span class="setting-label"
              >🔔 {{ t('profile.notifications') }}</span
            >
          </div>
          <span class="coming-soon-badge">{{ t('profile.comingSoon') }}</span>
        </div>

        <div class="setting-item disabled">
          <div class="setting-info">
            <span class="setting-label">🎨 {{ t('profile.theme') }}</span>
          </div>
          <span class="coming-soon-badge">{{ t('profile.comingSoon') }}</span>
        </div>
      </div>

      <div class="profile-section">
        <h3 class="section-title">{{ t('profile.about') }}</h3>
        <div class="info-item">
          <span>{{ t('profile.version') }}</span>
          <span>1.0.0</span>
        </div>
      </div>

      <!-- Donation Button -->
      <button class="btn btn-donation btn-block" @click="handleDonate">
        <span class="donation-icon">⭐</span>
        <span>{{ t('donation.title') }}</span>
      </button>

      <button class="btn btn-danger btn-block" @click="handleLogout">
        {{ t('profile.logout') }}
      </button>
    </div>

    <!-- Language Selection Modal -->
    <div
      v-if="showLanguageModal"
      class="modal-overlay"
      @click.self="showLanguageModal = false"
    >
      <div class="modal language-modal">
        <div class="modal-header">
          <h2 class="modal-title">{{ t('profile.language') }}</h2>
        </div>

        <div class="language-list">
          <button
            v-for="lang in availableLocales"
            :key="lang.code"
            :class="['language-item', { active: currentLocale === lang.code }]"
            @click="handleLanguageSelect(lang.code)"
          >
            <span class="language-flag">{{ lang.flag }}</span>
            <span class="language-name">{{ lang.name }}</span>
            <span v-if="currentLocale === lang.code" class="language-check"
              >✓</span
            >
          </button>
        </div>

        <div class="modal-footer">
          <button
            class="btn btn-secondary btn-block"
            @click="showLanguageModal = false"
          >
            {{ t('common.cancel') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Donation Modal -->
    <DonationModal
      :show="showDonationModal"
      @close="showDonationModal = false"
    />
  </div>
</template>

<style scoped>
.page-content {
  padding-top: var(--spacing-md);
}
.profile-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--spacing-xl);
  background: rgba(var(--tg-theme-secondary-bg-rgb, 244, 244, 245), 0.6);
  /* backdrop-filter: blur(10px); */
  border-radius: var(--border-radius);
  margin-bottom: var(--spacing-lg);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.profile-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(
    135deg,
    var(--tg-theme-button-color) 0%,
    #1a6bb5 100%
  );
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: var(--spacing-md);
  box-shadow: 0 4px 15px rgba(36, 129, 204, 0.3);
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

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-md);
  background: rgba(var(--tg-theme-secondary-bg-rgb, 244, 244, 245), 0.6);
  /* backdrop-filter: blur(10px); */
  border-radius: var(--border-radius-sm);
  margin-bottom: var(--spacing-xs);
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.setting-item:hover:not(.disabled) {
  background: rgba(var(--tg-theme-secondary-bg-rgb, 244, 244, 245), 0.8);
  transform: translateY(-1px);
}

.setting-item:active:not(.disabled) {
  transform: translateY(0);
}

.setting-item.disabled {
  opacity: 0.6;
  cursor: default;
}

.setting-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.setting-label {
  font-weight: 500;
}

.setting-description {
  font-size: 12px;
}

.setting-value {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.current-value {
  font-size: 14px;
}

.setting-arrow {
  font-size: 20px;
  line-height: 114%;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-md);
  background: rgba(var(--tg-theme-secondary-bg-rgb, 244, 244, 245), 0.6);
  /* backdrop-filter: blur(10px); */
  border-radius: var(--border-radius-sm);
  margin-bottom: var(--spacing-xs);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.info-item span:last-child {
  font-size: 14px;
}

.coming-soon-badge {
  font-size: 11px;
  padding: 4px 8px;
  background: rgba(var(--tg-theme-button-color-rgb, 36, 129, 204), 0.2);
  color: var(--tg-theme-button-color);
  border-radius: 4px;
  font-weight: 500;
}

.language-modal {
  max-width: 400px;
}

.language-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  margin-bottom: var(--spacing-lg);
}

.language-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  background: rgba(var(--tg-theme-secondary-bg-rgb, 244, 244, 245), 0.5);
  border: 2px solid transparent;
  border-radius: var(--border-radius-sm);
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
  font-size: 16px;
}

.language-item:hover {
  background: rgba(var(--tg-theme-secondary-bg-rgb, 244, 244, 245), 0.7);
}

.language-item.active {
  border-color: var(--tg-theme-button-color);
  background: rgba(var(--tg-theme-button-color-rgb, 36, 129, 204), 0.1);
}

.language-flag {
  font-size: 24px;
}

.language-name {
  flex: 1;
  font-weight: 500;
  text-align: left;
}

.language-check {
  font-size: 20px;
  color: var(--tg-theme-button-color);
}

.btn-donation {
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(251, 191, 36, 0.4);
  margin-bottom: var(--spacing-md);
  position: relative;
  overflow: hidden;
}

.btn-donation::after {
  content: '';
  position: absolute;
  top: 50%;
  left: -100%;
  width: 30%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.4),
    transparent
  );
  transform: translateY(-50%) skewX(-20deg);
  animation: shimmer 3s infinite;
}

.btn-donation:active {
  transform: scale(0.98);
  box-shadow: 0 2px 8px rgba(251, 191, 36, 0.5);
}

.donation-icon {
  font-size: 20px;
  animation: sparkle 2s ease-in-out infinite;
}
</style>
