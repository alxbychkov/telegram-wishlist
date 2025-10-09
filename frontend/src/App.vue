<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter, RouterView } from 'vue-router';
import { useTelegram } from './composables/useTelegram';
import DevTools from './components/common/DevTools.vue';
import { useBackButton } from './composables/useBackButton';

useBackButton();

const router = useRouter();
const { isInTelegram } = useTelegram();

onMounted(() => {
  // Инициализация Telegram WebApp
  // @ts-ignore
  if (window.Telegram?.WebApp) {
    // @ts-ignore
    const tg = window.Telegram.WebApp;
    tg.ready();
    tg.expand();

    // Отключаем вертикальные свайпы (пункт 3)
    tg.disableVerticalSwipes();

    // Добавляем класс для стилизации
    if (isInTelegram.value) {
      document.body.classList.add('in-telegram');
    }

    // Применяем тему Telegram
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
      // Если есть параметр, переходим на вишлист
      router.push(`/wishlist/${startParam}`);
    }
  }
});
</script>

<template>
  <RouterView v-slot="{ Component }">
    <keep-alive>
      <component :is="Component" />
    </keep-alive>
  </RouterView>
  <DevTools v-if="!isInTelegram" />
</template>

<style scoped></style>
