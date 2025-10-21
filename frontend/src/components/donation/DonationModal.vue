<script setup lang="ts">
import { ref } from 'vue';
import { useLocale } from '../../composables/useLocale';
import { donationApi } from '../../api/donation.api';
import { telegram } from '../../utils/telegram';

defineProps<{
  show: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const { t } = useLocale();
const isProcessing = ref(false);

const amounts = [
  { value: 10, label: t('donation.amounts.small'), emoji: '☕' },
  { value: 100, label: t('donation.amounts.medium'), emoji: '🍕' },
  { value: 500, label: t('donation.amounts.large'), emoji: '🎉' },
];

async function handleDonate(amount: number) {
  if (isProcessing.value) return;

  telegram.impactOccurred('medium');
  isProcessing.value = true;

  try {
    // Получаем данные инвойса с бэкенда
    const invoiceData = await donationApi.createDonation(amount);

    // Открываем нативное окно оплаты через Telegram WebApp API
    if (telegram.instance?.openInvoice) {
      telegram.instance.openInvoice(invoiceData.link, (status: string) => {
        if (status === 'paid') {
          telegram.notificationOccurred('success');
          telegram.showAlert(t('donation.success'));
        } else if (status === 'cancelled') {
          telegram.notificationOccurred('warning');
        } else if (status === 'failed') {
          telegram.notificationOccurred('error');
          telegram.showAlert(t('donation.error'));
        }
        emit('close');
      });
    } else {
      // Фолбек если API недоступен
      await telegram.showAlert('Оплата доступна только в Telegram приложении');
      emit('close');
    }
  } catch (err: any) {
    console.error('Donation error:', err);
    telegram.notificationOccurred('error');
    await telegram.showAlert(t('donation.error'));
    emit('close');
  } finally {
    isProcessing.value = false;
  }
}
</script>

<template>
  <div v-if="show" class="modal-overlay" @click.self="emit('close')">
    <div class="modal donation-modal">
      <div class="modal-header">
        <div class="modal-icon">⭐</div>
        <h2 class="modal-title">{{ t('donation.title') }}</h2>
        <p class="modal-description">{{ t('donation.description') }}</p>
      </div>

      <div class="donation-amounts">
        <button
          v-for="item in amounts"
          :key="item.value"
          class="amount-button"
          :disabled="isProcessing"
          @click="handleDonate(item.value)"
        >
          <div class="amount-emoji">{{ item.emoji }}</div>
          <div class="amount-label">{{ item.label }}</div>
          <div class="amount-value">
            {{ item.value }} {{ t('donation.stars') }}
          </div>
        </button>
      </div>

      <p v-if="isProcessing" class="processing-text">
        {{ t('donation.processing') }}
      </p>

      <div class="modal-footer">
        <button
          class="btn btn-secondary btn-block"
          @click="emit('close')"
          :disabled="isProcessing"
        >
          {{ t('donation.cancel') }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-title {
  text-align: center;
}
.donation-modal {
  max-width: 400px;
}

.modal-icon {
  font-size: 48px;
  text-align: center;
  margin-bottom: var(--spacing-md);
  animation: sparkle 2s ease-in-out infinite;
}

@keyframes sparkle {
  0%,
  100% {
    transform: scale(1) rotate(0deg);
    filter: brightness(1);
  }
  25% {
    transform: scale(1.1) rotate(-5deg);
    filter: brightness(1.2);
  }
  75% {
    transform: scale(1.1) rotate(5deg);
    filter: brightness(1.2);
  }
}

.modal-description {
  font-size: 14px;
  color: var(--tg-theme-hint-color);
  text-align: center;
  margin-top: var(--spacing-xs);
  line-height: 1.5;
}

.donation-amounts {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  margin: var(--spacing-xl) 0;
}

.amount-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--spacing-lg);
  background: linear-gradient(
    135deg,
    rgba(251, 191, 36, 0.1) 0%,
    rgba(245, 158, 11, 0.05) 100%
  );
  border: 2px solid rgba(251, 191, 36, 0.3);
  border-radius: var(--border-radius);
  cursor: pointer;
  transition: all 0.3s;
  font-family: inherit;
  position: relative;
  overflow: hidden;
}

.amount-button::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: linear-gradient(
    45deg,
    transparent 30%,
    rgba(255, 255, 255, 0.2) 50%,
    transparent 70%
  );
  transform: translateX(-100%) translateY(-100%) rotate(45deg);
  transition: transform 0.6s;
}

.amount-button:hover::before {
  transform: translateX(100%) translateY(100%) rotate(45deg);
}

.amount-button:hover {
  border-color: rgba(251, 191, 36, 0.6);
  background: linear-gradient(
    135deg,
    rgba(251, 191, 36, 0.15) 0%,
    rgba(245, 158, 11, 0.1) 100%
  );
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(251, 191, 36, 0.2);
}

.amount-button:active {
  transform: translateY(0);
}

.amount-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.amount-emoji {
  font-size: 32px;
  margin-bottom: var(--spacing-xs);
}

.amount-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--tg-theme-text-color);
  margin-bottom: 4px;
}

.amount-value {
  font-size: 18px;
  font-weight: 700;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.processing-text {
  text-align: center;
  font-size: 13px;
  color: var(--tg-theme-hint-color);
  margin-bottom: var(--spacing-md);
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.6;
  }
  50% {
    opacity: 1;
  }
}
</style>
