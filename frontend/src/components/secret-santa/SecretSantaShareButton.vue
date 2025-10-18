<script setup lang="ts">
import { ref } from 'vue';
import { useLocale } from '../../composables/useLocale';
import { telegram } from '../../utils/telegram';

const props = defineProps<{
  eventId: string;
  eventTitle: string;
}>();

const { t } = useLocale();
const copied = ref(false);

const botUsername = import.meta.env.VITE_BOT_USERNAME;
const telegramAppUrl = `https://t.me/${botUsername}/?startapp=ss_${props.eventId}`;

async function copyLink() {
  try {
    await navigator.clipboard.writeText(telegramAppUrl);
    copied.value = true;
    telegram.notificationOccurred('success');
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch (err) {
    console.error('Failed to copy:', err);
  }
}

function shareViaTelegram() {
  const text = `Присоединяйся к Secret Santa: ${props.eventTitle} 🎅🎁`;
  const url = `https://t.me/share/url?url=${encodeURIComponent(
    telegramAppUrl
  )}&text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}
</script>

<template>
  <div class="share-container">
    <button class="btn btn-primary btn-sm" @click="shareViaTelegram">
      {{ t('secretSanta.shareEvent') }}
    </button>
    <button class="btn btn-secondary btn-sm" @click="copyLink">
      {{ copied ? t('secretSanta.linkCopied') : t('wishlist.copyLink') }}
    </button>
  </div>
</template>

<style scoped>
.share-container {
  display: flex;
  gap: var(--spacing-sm);
  flex-wrap: wrap;
}
</style>
