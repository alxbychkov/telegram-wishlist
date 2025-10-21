<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useLocale } from '../../composables/useLocale';
import { secretSantaApi } from '../../api/secret-santa.api';
import { telegram } from '../../utils/telegram';
import LoadingSpinner from '../../components/common/LoadingSpinner.vue';
import EmptyState from '../../components/common/EmptyState.vue';
import PremiumBadge from '../../components/common/PremiumBadge.vue';
import type { SecretSantaEvent } from '../../types/secret-santa';
import { EventStatus } from '../../types/secret-santa';

const router = useRouter();
const { t } = useLocale();

const isDev = computed(() => import.meta.env.DEV);

const events = ref<SecretSantaEvent[]>([]);
const isLoading = ref(false);

onMounted(async () => {
  await loadEvents();
});

async function loadEvents() {
  isLoading.value = true;
  try {
    const response = await secretSantaApi.getMyEvents();
    events.value = response.events;
  } catch (err) {
    console.error('Load events error:', err);
    telegram.notificationOccurred('error');
  } finally {
    isLoading.value = false;
  }
}

function handleCreate() {
  telegram.impactOccurred('light');
  router.push('/secret-santa/create');
}

function openEvent(id: string) {
  telegram.impactOccurred('light');
  router.push(`/secret-santa/${id}`);
}

function getStatusColor(status: EventStatus): string {
  switch (status) {
    case EventStatus.DRAFT:
    case EventStatus.OPEN:
      return 'status-draft';
    case EventStatus.ACTIVE:
      return 'status-active';
    case EventStatus.COMPLETED:
      return 'status-completed';
    default:
      return '';
  }
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <h1 class="page-title">{{ $t('secretSanta.title') }}</h1>
    </div>

    <div v-if="!isDev" class="page-content">
      <button
        class="btn btn-primary btn-block create-btn"
        @click="handleCreate"
      >
        {{ t('secretSanta.create') }}
      </button>

      <LoadingSpinner v-if="isLoading" />

      <EmptyState v-else-if="!events.length">
        <template #icon>🎅</template>
        <template #title>{{ t('secretSanta.noEvents') }}</template>
        <template #description>
          {{ t('secretSanta.noEventsDescription') }}
        </template>
      </EmptyState>

      <ul v-else class="list">
        <li
          v-for="event in events"
          :key="event.id"
          class="list-item event-item"
          @click="openEvent(event.id)"
        >
          <div class="event-content">
            <div class="event-header">
              <div class="event-title-row">
                <h3 class="event-title">{{ event.title }}</h3>
                <PremiumBadge v-if="event.isPremium" size="sm" />
              </div>
              <span :class="['event-status', getStatusColor(event.status)]">
                {{ t(`secretSanta.status.${event.status}`) }}
              </span>
            </div>

            <div class="event-meta">
              <span class="meta-item">
                📅 {{ formatDate(event.eventDate) }}
              </span>
              <span v-if="event.priceLimit" class="meta-item">
                💰 {{ event.priceLimit }}₽
              </span>
            </div>

            <div class="event-footer">
              <span class="participants-count">
                👥 {{ event._count?.participants || 0 }}
              </span>
              <span class="event-arrow">›</span>
            </div>
          </div>
        </li>
      </ul>
    </div>

    <div v-else class="page-content">
      <LoadingSpinner v-if="isLoading" />

      <EmptyState v-else>
        <template #icon>🎅</template>
        <template #title>{{ t('common.indev') }}</template>
        <template #description>
          {{ t('secretSanta.noEventsDescription') }}
        </template>
      </EmptyState>
    </div>
  </div>
</template>

<style scoped>
.event-title-row {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  flex: 1;
}

.event-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.create-btn {
  margin-bottom: var(--spacing-lg);
}

.event-item {
  padding: var(--spacing-md);
}

.event-content {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.event-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--spacing-sm);
}

.event-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  flex: 1;
}

.event-status {
  font-size: 11px;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: 500;
  white-space: nowrap;
}

.status-draft {
  background: rgba(156, 163, 175, 0.2);
  color: #6b7280;
}

.status-active {
  background: rgba(34, 197, 94, 0.2);
  color: #22c55e;
}

.status-completed {
  background: rgba(59, 130, 246, 0.2);
  color: #3b82f6;
}

.event-meta {
  display: flex;
  gap: var(--spacing-md);
  font-size: 14px;
  color: var(--tg-theme-hint-color);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.event-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: var(--spacing-xs);
}

.participants-count {
  font-size: 14px;
  color: var(--tg-theme-hint-color);
}

.event-arrow {
  font-size: 20px;
  color: var(--tg-theme-hint-color);
}
</style>
