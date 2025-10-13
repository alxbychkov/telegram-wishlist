<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { telegram } from '../../utils/telegram'

const route = useRoute()
const router = useRouter()

const navItems = [
  {
    name: 'home',
    icon: '🎁',
    label: 'Мои',
    path: '/home'
  },
  {
    name: 'favorites',
    icon: '❤️',
    label: 'Избранное',
    path: '/favorites'
  },
  {
    name: 'explore',
    icon: '🔍',
    label: 'Найти',
    path: '/explore'
  },
  {
    name: 'profile',
    icon: '👤',
    label: 'Профиль',
    path: '/profile'
  }
]

const currentRoute = computed(() => route.name)

function navigateTo(path: string) {
  telegram.impactOccurred('light')
  router.push(path)
}
</script>

<template>
  <nav class="bottom-nav">
    <button
      v-for="item in navItems"
      :key="item.name"
      :class="['nav-item', { active: currentRoute === item.name }]"
      @click="navigateTo(item.path)"
    >
      <span class="nav-icon">{{ item.icon }}</span>
      <span class="nav-label">{{ item.label }}</span>
    </button>
  </nav>
</template>

<style scoped>
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  background-color: var(--tg-theme-bg-color);
  border-top: 1px solid var(--tg-theme-secondary-bg-color);
  padding-bottom: env(safe-area-inset-bottom, 0);
  z-index: 100;
}

.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px 4px;
  gap: 4px;
  background: none;
  border: none;
  cursor: pointer;
  transition: opacity 0.2s;
  color: var(--tg-theme-hint-color);
  -webkit-tap-highlight-color: transparent;
  user-select: none;
}

.nav-item:active {
  opacity: 0.6;
}

.nav-item.active {
  color: var(--tg-theme-button-color);
}

.nav-icon {
  font-size: 24px;
  line-height: 1;
}

.nav-label {
  font-size: 11px;
  font-weight: 500;
  line-height: 1;
}

/* Для Telegram WebApp добавляем больше отступа */
.in-telegram .bottom-nav {
  padding-bottom: calc(8px + env(safe-area-inset-bottom, 0));
}
</style>