<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { type ReservationWithItem } from '../../types'
import { telegram } from '../../utils/telegram'
import { PriorityLabels } from '../../types'

const props = defineProps<{
  reservation: ReservationWithItem
}>()

const emit = defineEmits<{
  unreserve: [id: string]
}>()

const router = useRouter()
const item = computed(() => props.reservation.item)
const wishlist = computed(() => props.reservation.item.wishlist)

function openWishlist() {
  telegram.impactOccurred('light')
  router.push(`/wishlist/${wishlist.value.slug}`)
}

function handleUnreserve() {
  telegram.impactOccurred('medium')
  emit('unreserve', item.value.id)
}
</script>

<template>
  <div class="reserved-item-card">
    <div class="wishlist-badge" @click="openWishlist">
      <span class="badge-icon">🎁</span>
      <div class="badge-info">
        <span class="badge-title">{{ wishlist.title }}</span>
        <span class="badge-owner">
          {{ wishlist.user?.firstName || wishlist.user?.username || $t('explore.anonimous') }}
        </span>
      </div>
      <span class="badge-arrow">›</span>
    </div>

    <div class="item-content">
      <div class="item-image" v-if="item.imageUrl">
        <img :src="item.imageUrl" :alt="item.title" />
      </div>
      
      <div class="item-details">
        <div class="item-header">
          <h3 class="item-title">{{ item.title }}</h3>
          <span 
            v-if="item.priority > 0" 
            :class="['priority-badge', `priority-${item.priority === 2 ? 'high' : 'medium'}`]"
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
      <button class="btn btn-secondary btn-sm btn-block" @click="handleUnreserve">
        {{ $t('item.unreserve') }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.reserved-item-card {
  background: rgba(var(--tg-theme-secondary-bg-rgb, 244, 244, 245), 0.6);
  backdrop-filter: blur(10px);
  border-radius: var(--border-radius);
  padding: var(--spacing-md);
  margin-bottom: var(--spacing-md);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.wishlist-badge {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm);
  background: rgba(var(--tg-theme-button-color-rgb, 36, 129, 204), 0.1);
  border-radius: var(--border-radius-sm);
  margin-bottom: var(--spacing-md);
  cursor: pointer;
  transition: all 0.2s;
}

.wishlist-badge:hover {
  background: rgba(var(--tg-theme-button-color-rgb, 36, 129, 204), 0.15);
}

.wishlist-badge:active {
  transform: scale(0.98);
}

.badge-icon {
  font-size: 24px;
}

.badge-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.badge-title {
  font-weight: 600;
  font-size: 14px;
  color: var(--tg-theme-text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.badge-owner {
  font-size: 12px;
  color: var(--tg-theme-hint-color);
}

.badge-arrow {
  font-size: 20px;
  color: var(--tg-theme-hint-color);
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
  background: rgba(var(--tg-theme-bg-rgb, 255, 255, 255), 0.5);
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

.item-actions {
  display: flex;
  gap: var(--spacing-sm);
}
</style>