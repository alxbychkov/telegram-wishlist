<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter, RouterView } from 'vue-router';
import { telegram } from './utils/telegram';
import AppLayout from './components/layout/AppLayout.vue';
import DevTools from './components/common/DevTools.vue';

const router = useRouter();

onMounted(() => {
  if (telegram.isInTelegram) {
    // Добавляем класс для стилизации
    document.body.classList.add('in-telegram');

    const tg = telegram.instance;

    // Применяем тему
    if (tg.themeParams) {
      document.documentElement.style.setProperty(
        '--tg-theme-bg-color',
        tg.themeParams.bg_color || '#ffffff'
      );
      document.documentElement.style.setProperty(
        '--tg-theme-text-color',
        tg.themeParams.text_color || '#000000'
      );
      document.documentElement.style.setProperty(
        '--tg-theme-hint-color',
        tg.themeParams.hint_color || '#999999'
      );
      document.documentElement.style.setProperty(
        '--tg-theme-link-color',
        tg.themeParams.link_color || '#2481cc'
      );
      document.documentElement.style.setProperty(
        '--tg-theme-button-color',
        tg.themeParams.button_color || '#2481cc'
      );
      document.documentElement.style.setProperty(
        '--tg-theme-button-text-color',
        tg.themeParams.button_text_color || '#ffffff'
      );
      document.documentElement.style.setProperty(
        '--tg-theme-secondary-bg-color',
        tg.themeParams.secondary_bg_color || '#f4f4f5'
      );
    }

    // Safe area insets
    if (tg.safeAreaInset) {
      document.documentElement.style.setProperty(
        '--tg-safe-area-inset-top',
        `${tg.safeAreaInset.top}px`
      );
      document.documentElement.style.setProperty(
        '--tg-safe-area-inset-bottom',
        `${tg.safeAreaInset.bottom}px`
      );
    }

    // Обрабатываем startapp параметр
    const startParam = tg.initDataUnsafe?.start_param;
    if (startParam) {
      router.push(`/wishlist/${startParam}`);
    }
  }
});
</script>

<template>
  <AppLayout>
    <RouterView v-slot="{ Component }">
      <keep-alive>
        <component :is="Component" />
      </keep-alive>
    </RouterView>
  </AppLayout>
  <DevTools v-if="!telegram.isInTelegram" />
</template>

<style scoped></style>
