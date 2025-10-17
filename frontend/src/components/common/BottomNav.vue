<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { telegram } from '../../utils/telegram';

const route = useRoute();
const router = useRouter();

const navItems = [
  {
    name: 'home',
    icon: '🎁',
    label: 'Мои',
    path: '/home',
  },
  {
    name: 'favorites',
    icon: '❤️',
    label: 'Избранное',
    path: '/favorites',
  },
  {
    name: 'secret-santa',
    icon: '🎅',
    label: 'Santa',
    path: '/secret-santa',
  },
  {
    name: 'explore',
    icon: '🔍',
    label: 'Найти',
    path: '/explore',
  },
  {
    name: 'profile',
    icon: '👤',
    label: 'Профиль',
    path: '/profile',
  },
];

const currentRoute = computed(() => route.name);

function navigateTo(path: string) {
  telegram.impactOccurred('light');
  router.push(path);
}
</script>

<template>
  <div class="bottom-nav-wrapper">
    <nav class="bottom-nav">
      <button
        v-for="item in navItems"
        :key="item.name"
        :class="['nav-item', { active: currentRoute === item.name }]"
        @click="navigateTo(item.path)"
        vHaptic
      >
        <span class="nav-icon">{{ item.icon }}</span>
        <span class="nav-label">{{ $t(`nav.${item.name}`) }}</span>
      </button>
    </nav>
  </div>
</template>

<style scoped>
.bottom-nav-wrapper {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px 10px calc(10px + var(--tg-safe-area-inset-bottom, 0));
  pointer-events: none;
  z-index: 100;
  max-width: 500px;
  margin: 0 auto;
}

.bottom-nav {
  display: flex;
  background: rgba(var(--tg-theme-secondary-bg-rgb, 244, 244, 245), 0.8);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border-radius: 40px;
  padding: 4px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  pointer-events: auto;
  border: 1px solid rgba(0, 0, 0, 0.04);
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
  transition: all 0.2s;
  color: var(--tg-theme-hint-color);
  -webkit-tap-highlight-color: transparent;
  user-select: none;
  border-radius: 40px;
  position: relative;
}

.nav-item::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 40px;
  background: var(--tg-theme-hint-color);
  opacity: 0;
  transition: opacity 0.2s;
  width: 90%;
  margin: auto;
}

.nav-item:active::before {
  opacity: 0.2;
}

.nav-item.active::before {
  opacity: 0.2;
}

.nav-item.active {
  color: var(--tg-theme-text-color);
}

.nav-icon {
  font-size: 24px;
  line-height: 1;
  position: relative;
  z-index: 1;
  transition: transform 0.2s;
}

.nav-item:active .nav-icon {
  transform: scale(0.9);
}

.nav-label {
  font-size: 11px;
  font-weight: 500;
  line-height: 1;
  position: relative;
  z-index: 1;
}
</style>
