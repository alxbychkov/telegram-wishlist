<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { wishlistApi } from '../api/wishlist.api';
import type { WishlistView } from '../types';
import { useLocale } from '../composables/useLocale';
import { telegram } from '../utils/telegram';
import LoadingSpinner from '../components/common/LoadingSpinner.vue';
import EmptyState from '../components/common/EmptyState.vue';

const router = useRouter();
const { t } = useLocale();
const viewedWishlists = ref<WishlistView[]>([]);
const isLoading = ref(false);

onMounted(async () => {
  await loadHistory();
});

async function loadHistory() {
  isLoading.value = true;
  try {
    const response = await wishlistApi.getViewedWishlists();
    viewedWishlists.value = response.views;
  } catch (err) {
    console.error('Load history error:', err);
  } finally {
    isLoading.value = false;
  }
}

function openWishlist(slug: string) {
  telegram.impactOccurred('light');
  router.push(`/wishlist/${slug}`);
}

function pluralize(
  count: number,
  one: string,
  few: string,
  many: string
): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}

function formatDate(date: string): string {
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return t('explore.today');
  if (days === 1) return t('explore.yesterday');
  if (days < 7) return t('explore.daysAgo', { count: days });

  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}
</script>

<template>
  <div class="page">
    <div class="page-content">
      <div class="section-header">
        <h2 class="section-title">{{ $t('explore.sectionTitle') }}</h2>
        <p class="section-description">
          {{ $t('explore.sectionDescription') }}
        </p>
      </div>

      <LoadingSpinner v-if="isLoading" />

      <EmptyState v-else-if="!viewedWishlists.length">
        <template #icon>🔍</template>
        <template #title>{{ $t('explore.empty') }}</template>
        <template #description>{{ $t('explore.emptyDescription') }}</template>
      </EmptyState>

      <ul v-else class="list">
        <li
          v-for="view in viewedWishlists"
          :key="view.id"
          class="list-item history-item"
          @click="openWishlist(view.wishlist.slug)"
        >
          <div class="history-content">
            <div class="history-info">
              <h3 class="history-title">{{ view.wishlist.title }}</h3>
              <p class="history-owner">
                {{
                  view.wishlist.user?.firstName ||
                  view.wishlist.user?.username ||
                  $t('explore.anonimous')
                }}
              </p>
              <div class="history-meta">
                <span class="meta-item">
                  {{ view.wishlist._count.items }}
                  {{
                    pluralize(
                      view.wishlist._count.items,
                      $t('home.items.one'),
                      $t('home.items.few'),
                      $t('home.items.many')
                    )
                  }}
                </span>
                <span class="meta-divider">•</span>
                <span class="meta-item">{{ formatDate(view.updatedAt) }}</span>
              </div>
            </div>
            <div class="history-arrow">›</div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.page-content {
  padding-top: var(--spacing-md);
}
.section-header {
  margin-bottom: var(--spacing-lg);
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 var(--spacing-xs) 0;
  color: var(--tg-theme-button-text-color);
}

.section-description {
  font-size: 14px;
  color: var(--tg-theme-hint-color);
  margin: 0;
}

.history-item {
  padding: var(--spacing-md);
}

.history-content {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.history-info {
  flex: 1;
  min-width: 0;
}

.history-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 4px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.history-owner {
  font-size: 14px;
  /* color: var(--tg-theme-hint-color); */
  margin: 0 0 4px 0;
}

.history-meta {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  font-size: 13px;
  /* color: var(--tg-theme-hint-color); */
}

.meta-divider {
  opacity: 0.5;
}

.history-arrow {
  font-size: 20px;
  /* color: var(--tg-theme-hint-color); */
  flex-shrink: 0;
}
</style>
