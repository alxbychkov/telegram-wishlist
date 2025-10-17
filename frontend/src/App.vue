<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter, RouterView } from 'vue-router';
import { useAuthStore } from './stores/auth';
import { telegram } from './utils/telegram';
import AppLayout from './components/layout/AppLayout.vue';
import DevTools from './components/common/DevTools.vue';

const router = useRouter();
const authStore = useAuthStore();

// Функция для конвертации hex в RGB
function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result && result[1] && result[2] && result[3]
    ? `${parseInt(result[1] ?? '00', 16)}, ${parseInt(
        result[2] ?? '00',
        16
      )}, ${parseInt(result[3] ?? '00', 16)}`
    : '244, 244, 245';
}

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

      // Добавляем RGB версии
      const secondaryBgRgb = hexToRgb(
        tg.themeParams.secondary_bg_color || '#f4f4f5'
      );
      document.documentElement.style.setProperty(
        '--tg-theme-secondary-bg-rgb',
        secondaryBgRgb
      );

      const bgRgb = hexToRgb(tg.themeParams.bg_color || '#ffffff');
      document.documentElement.style.setProperty('--tg-theme-bg-rgb', bgRgb);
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
      if (authStore.token) {
        // Проверяем тип ссылки
        if (startParam.startsWith('ss_')) {
          // Secret Santa event
          const eventId = startParam.substring(3);
          router.push(`/secret-santa/${eventId}`);
        } else {
          // Wishlist
          router.push(`/wishlist/${startParam}`);
        }
      } else {
        router.push({
          name: 'login',
          query: {
            redirect: startParam.startsWith('ss_')
              ? `/secret-santa/${startParam.substring(3)}`
              : `/wishlist/${startParam}`,
          },
        });
      }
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
