<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useLocale } from '../../composables/useLocale';
import { secretSantaApi } from '../../api/secret-santa.api';
import { telegram } from '../../utils/telegram';
import type { CreateSecretSantaEventDto } from '../../types/secret-santa';

const router = useRouter();
const { t } = useLocale();

const formData = ref<CreateSecretSantaEventDto>({
  title: '',
  description: '',
  eventDate: '',
  priceLimit: undefined,
  allowWishlist: true,
  allowExclusions: true,
});

const isLoading = ref(false);

// Установим минимальную дату - сегодня
const today = new Date().toISOString().split('T')[0];

async function handleSubmit() {
  isLoading.value = true;
  try {
    // Конвертируем дату в ISO формат
    const dto = {
      ...formData.value,
      eventDate: new Date(formData.value.eventDate).toISOString(),
    };

    const response = await secretSantaApi.createEvent(dto);
    telegram.notificationOccurred('success');
    router.push(`/secret-santa/${response.event.id}`);
  } catch (err: any) {
    console.error('Create event error:', err);
    telegram.notificationOccurred('error');
    await telegram.showAlert(err.response?.data?.error || t('errors.generic'));
  } finally {
    isLoading.value = false;
  }
}

function handleCancel() {
  telegram.impactOccurred('light');
  router.back();
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <h1 class="page-title">{{ t('secretSanta.newEvent') }}</h1>
    </div>

    <div class="page-content">
      <form @submit.prevent="handleSubmit" class="create-form">
        <div class="form-group">
          <label class="form-label">{{ t('secretSanta.eventTitle') }} *</label>
          <input
            v-model="formData.title"
            type="text"
            class="input"
            :placeholder="t('secretSanta.eventTitlePlaceholder')"
            required
            maxlength="100"
          />
        </div>

        <div class="form-group">
          <label class="form-label">{{
            t('secretSanta.eventDescription')
          }}</label>
          <textarea
            v-model="formData.description"
            class="textarea"
            :placeholder="t('secretSanta.eventDescriptionPlaceholder')"
            rows="4"
            maxlength="500"
          ></textarea>
        </div>

        <div class="form-group">
          <label class="form-label">{{ t('secretSanta.eventDate') }} *</label>
          <input
            v-model="formData.eventDate"
            type="date"
            class="input"
            :min="today"
            required
          />
          <p class="form-hint">📅 Дата проведения события</p>
        </div>

        <div class="form-group">
          <label class="form-label">{{ t('secretSanta.priceLimit') }}</label>
          <input
            v-model.number="formData.priceLimit"
            type="number"
            class="input"
            :placeholder="t('secretSanta.priceLimitPlaceholder')"
            min="0"
            step="100"
          />
          <p class="form-hint">💰 Рекомендуемая стоимость подарка</p>
        </div>

        <div class="settings-section">
          <h3 class="settings-title">⚙️ Настройки</h3>

          <div class="form-group">
            <label class="form-checkbox">
              <input v-model="formData.allowWishlist" type="checkbox" />
              <div class="checkbox-content">
                <span class="checkbox-label">{{
                  t('secretSanta.allowWishlist')
                }}</span>
                <span class="checkbox-hint">{{
                  t('secretSanta.allowWishlistHint')
                }}</span>
              </div>
            </label>
          </div>

          <div class="form-group">
            <label class="form-checkbox">
              <input v-model="formData.allowExclusions" type="checkbox" />
              <div class="checkbox-content">
                <span class="checkbox-label">{{
                  t('secretSanta.allowExclusions')
                }}</span>
                <span class="checkbox-hint">{{
                  t('secretSanta.allowExclusionsHint')
                }}</span>
              </div>
            </label>
          </div>
        </div>

        <div class="form-actions">
          <button
            type="button"
            class="btn btn-secondary"
            @click="handleCancel"
            :disabled="isLoading"
          >
            {{ t('common.cancel') }}
          </button>
          <button
            type="submit"
            class="btn btn-primary"
            :disabled="isLoading || !formData.title || !formData.eventDate"
          >
            <span v-if="isLoading" class="spinner"></span>
            <span v-else>{{ t('common.create') }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.create-form {
  max-width: 600px;
  margin: 0 auto;
}

.settings-section {
  margin: var(--spacing-xl) 0;
  padding: var(--spacing-md);
  background: rgba(var(--tg-theme-secondary-bg-rgb, 244, 244, 245), 0.3);
  border-radius: var(--border-radius);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.settings-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 var(--spacing-md) 0;
  color: var(--tg-theme-text-color);
}

.form-checkbox {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-sm);
  cursor: pointer;
  user-select: none;
  padding: var(--spacing-sm);
  background: rgba(var(--tg-theme-bg-rgb, 255, 255, 255), 0.5);
  border-radius: var(--border-radius-sm);
  transition: all 0.2s;
}

.form-checkbox:hover {
  background: rgba(var(--tg-theme-bg-rgb, 255, 255, 255), 0.7);
}

.form-checkbox input[type='checkbox'] {
  width: 20px;
  height: 20px;
  cursor: pointer;
  margin-top: 2px;
  flex-shrink: 0;
}

.checkbox-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.checkbox-label {
  font-weight: 500;
  font-size: 15px;
  color: var(--tg-theme-text-color);
}

.checkbox-hint {
  font-size: 13px;
  color: var(--tg-theme-hint-color);
  line-height: 1.4;
}

.form-hint {
  margin-top: var(--spacing-xs);
  font-size: 13px;
  color: var(--tg-theme-hint-color);
  display: flex;
  align-items: center;
  gap: 4px;
}

.form-actions {
  display: flex;
  gap: var(--spacing-sm);
  margin-top: var(--spacing-xl);
}

.form-actions .btn {
  flex: 1;
}

@media (max-width: 640px) {
  .form-actions {
    flex-direction: column-reverse;
  }

  .form-actions .btn {
    width: 100%;
  }
}
</style>
