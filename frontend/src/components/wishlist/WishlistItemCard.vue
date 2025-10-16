<script setup lang="ts">
import type { WishlistItem } from '../../types';
import { PriorityLabels } from '../../types';
import { useTelegram } from '../../composables/useTelegram';
import { useLocale } from '../../composables/useLocale';

defineProps<{
  item: WishlistItem;
  isOwner: boolean;
}>();

const emit = defineEmits<{
  edit: [item: WishlistItem];
  delete: [item: WishlistItem];
  reserve: [item: WishlistItem];
  unreserve: [item: WishlistItem];
}>();

const { impact, notification } = useTelegram();
const { t } = useLocale();

function handleEdit(item: WishlistItem) {
  impact('light');
  emit('edit', item);
}

function handleDelete(item: WishlistItem) {
  notification('warning');
  emit('delete', item);
}

function handleReserve(item: WishlistItem) {
  notification('success');
  emit('reserve', item);
}

function handleUnreserve(item: WishlistItem) {
  impact('light');
  emit('unreserve', item);
}

// Заглушка для изображения
const placeholderImage = '/images/empty.webp';

// Обработчик ошибки загрузки изображения
function handleImageError(event: Event) {
  const target = event.target as HTMLImageElement;
  target.src = placeholderImage;
}
</script>

<template>
  <div class="wishlist-item-card">
    <div class="item-content">
      <div class="item-image">
        <img
          :src="item.imageUrl || placeholderImage"
          :alt="item.title"
          @error="handleImageError"
        />
      </div>

      <div class="item-details">
        <div class="item-header">
          <h3 class="item-title">{{ item.title }}</h3>
          <span
            v-if="item.priority >= 0"
            :class="[
              'priority-badge',
              `priority-${
                item.priority === 2 ? 'high' : item.priority ? 'medium' : 'low'
              }`,
            ]"
          >
            {{ $t(`item.${PriorityLabels[item.priority]}`) }}
          </span>
        </div>

        <p v-if="item.description" class="item-description">
          {{ item.description }}
        </p>

        <div class="item-meta">
          <span v-if="item.price" class="item-price">
            {{ item.price.toLocaleString('ru-RU') }} ₽
          </span>
          <a
            v-if="item.url"
            :href="item.url"
            target="_blank"
            class="item-link"
            @click.stop
          >
            {{ $t('item.link') }} →
          </a>
        </div>
      </div>
    </div>

    <div class="item-actions">
      <template v-if="isOwner">
        <button class="btn btn-sm btn-secondary" @click="handleEdit(item)">
          {{ $t('common.edit') }}
        </button>
        <button class="btn btn-sm btn-danger" @click="handleDelete(item)">
          {{ $t('common.delete') }}
        </button>
      </template>

      <template v-else>
        <button
          v-if="!item.isReserved"
          class="btn btn-sm btn-primary btn-block"
          @click="handleReserve(item)"
        >
          {{ $t('item.reserve') }}
        </button>
        <button
          v-else-if="item.isReservedByMe"
          class="btn btn-sm btn-secondary btn-block"
          @click="handleUnreserve(item)"
        >
          {{ $t('item.unreserve') }}
        </button>
        <div v-else class="item-reserved">
          {{ $t('item.reserved') }}
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.wishlist-item-card {
  background-color: var(--tg-theme-secondary-bg-color);
  border-radius: var(--border-radius);
  padding: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

.item-content {
  display: flex;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

.item-image {
  flex-shrink: 0;
  width: 80px;
  height: 80px;
  border-radius: var(--border-radius-sm);
  overflow: hidden;
  background-color: var(--tg-theme-bg-color);
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-details {
  flex: 1;
  min-width: 0;
}

.item-header {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-xs);
  margin-bottom: var(--spacing-xs);
}

.item-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  flex: 1;
}

.item-description {
  font-size: 14px;
  color: var(--tg-theme-hint-color);
  margin-bottom: var(--spacing-sm);
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.item-meta {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  font-size: 14px;
}

.item-price {
  font-weight: 600;
  color: var(--tg-theme-button-color);
}

.item-link {
  color: var(--tg-theme-link-color);
  text-decoration: none;
  font-weight: 500;
}

.item-link:hover {
  text-decoration: underline;
}

.item-actions {
  display: flex;
  gap: var(--spacing-sm);
  flex-wrap: wrap;
}

.item-reserved {
  width: 100%;
  text-align: center;
  padding: var(--spacing-sm);
  background-color: rgba(34, 197, 94, 0.1);
  color: #22c55e;
  border-radius: var(--border-radius-sm);
  font-weight: 500;
}
</style>
