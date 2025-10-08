<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useWishlistStore } from '../../stores/wishlist'
import { wishlistApi } from '../../api/wishlist.api'
import AppHeader from '../../components/common/AppHeader.vue'
import LoadingSpinner from '../../components/common/LoadingSpinner.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import WishlistItemCard from '../../components/wishlist/WishlistItemCard.vue'
import WishlistItemModal from '../../components/wishlist/WishlistItemModal.vue'
import ShareButton from '../../components/wishlist/ShareButton.vue'
import type { WishlistItem } from '../../types'

const route = useRoute()
const router = useRouter()
const wishlistStore = useWishlistStore()

const slug = route.params.slug as string
const wishlist = computed(() => wishlistStore.currentWishlist)
const isOwner = computed(() => wishlist.value?.isOwner || false)

const showItemModal = ref(false)
const editingItem = ref<WishlistItem | null>(null)
const itemLoading = ref(false)
const deleteConfirm = ref<string | null>(null)

onMounted(async () => {
  await wishlistStore.fetchWishlistBySlug(slug)
})

async function handleAddItem() {
  editingItem.value = null
  showItemModal.value = true
}

async function handleEditItem(item: WishlistItem) {
  editingItem.value = item
  showItemModal.value = true
}

async function handleDeleteItem(item: WishlistItem) {
  if (deleteConfirm.value === item.id) {
    itemLoading.value = true
    try {
      await wishlistApi.deleteItem(item.id)
      await wishlistStore.fetchWishlistBySlug(slug)
      deleteConfirm.value = null
    } catch (err) {
      console.error('Delete item error:', err)
    } finally {
      itemLoading.value = false
    }
  } else {
    deleteConfirm.value = item.id
    setTimeout(() => {
      if (deleteConfirm.value === item.id) {
        deleteConfirm.value = null
      }
    }, 3000)
  }
}

async function handleSubmitItem(data: any) {
  itemLoading.value = true
  try {
    if (editingItem.value) {
      await wishlistApi.updateItem(editingItem.value.id, data)
    } else {
      await wishlistApi.createItem(wishlist.value!.id, data)
    }
    await wishlistStore.fetchWishlistBySlug(slug)
    showItemModal.value = false
    editingItem.value = null
  } catch (err) {
    console.error('Submit item error:', err)
  } finally {
    itemLoading.value = false
  }
}

async function handleReserveItem(item: WishlistItem) {
  try {
    await wishlistApi.reserveItem(item.id)
    await wishlistStore.fetchWishlistBySlug(slug)
  } catch (err) {
    console.error('Reserve item error:', err)
  }
}

async function handleUnreserveItem(item: WishlistItem) {
  try {
    await wishlistApi.unreserveItem(item.id)
    await wishlistStore.fetchWishlistBySlug(slug)
  } catch (err) {
    console.error('Unreserve item error:', err)
  }
}

function handleEditWishlist() {
  router.push(`/wishlist/${wishlist.value!.id}/edit`)
}
</script>

<template>
  <div>
    <AppHeader :title="wishlist?.title || 'Вишлист'">
      <template #actions>
        <button 
          v-if="isOwner" 
          class="btn btn-secondary btn-sm"
          @click="handleEditWishlist"
        >
          Настройки
        </button>
      </template>
    </AppHeader>

    <div class="container">
      <LoadingSpinner v-if="wishlistStore.isLoading && !wishlist" />
      
      <template v-else-if="wishlist">
        <div class="wishlist-info">
          <div class="wishlist-owner">
            {{ wishlist.user?.firstName || wishlist.user?.username || 'Аноним' }}
          </div>
          
          <p v-if="wishlist.description" class="wishlist-description">
            {{ wishlist.description }}
          </p>
          
          <ShareButton v-if="isOwner" :slug="wishlist.slug" />
        </div>

        <div class="wishlist-actions">
          <button 
            v-if="isOwner"
            class="btn btn-primary btn-block"
            @click="handleAddItem"
          >
            + Добавить подарок
          </button>
        </div>

        <EmptyState v-if="!wishlist.items?.length">
          <template #icon>🎁</template>
          <template #title>
            {{ isOwner ? 'Список пуст' : 'Пока нет подарков' }}
          </template>
          <template #description>
            {{ isOwner ? 'Добавьте первый подарок в вишлист' : 'Подождите, пока владелец добавит подарки' }}
          </template>
        </EmptyState>

        <div v-else class="wishlist-items">
          <WishlistItemCard
            v-for="item in wishlist.items"
            :key="item.id"
            :item="item"
            :is-owner="isOwner"
            @edit="handleEditItem"
            @delete="handleDeleteItem"
            @reserve="handleReserveItem"
            @unreserve="handleUnreserveItem"
          />
        </div>

        <WishlistItemModal
          :show="showItemModal"
          :item="editingItem"
          :loading="itemLoading"
          @close="showItemModal = false"
          @submit="handleSubmitItem"
        />
      </template>

      <EmptyState v-else>
        <template #icon>❌</template>
        <template #title>Вишлист не найден</template>
        <template #description>
          Проверьте правильность ссылки или попросите владельца поделиться заново
        </template>
        <template #action>
          <button class="btn btn-primary" @click="router.push('/')">
            На главную
          </button>
        </template>
      </EmptyState>
    </div>
  </div>
</template>

<style scoped>
.wishlist-info {
  background-color: var(--tg-theme-secondary-bg-color);
  border-radius: var(--border-radius);
  padding: var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
}

.wishlist-owner {
  font-size: 14px;
  color: var(--tg-theme-hint-color);
  margin-bottom: var(--spacing-sm);
}

.wishlist-description {
  color: var(--tg-theme-text-color);
  margin-bottom: var(--spacing-md);
  line-height: 1.5;
}

.wishlist-actions {
  margin-bottom: var(--spacing-lg);
}

.wishlist-items {
  margin-top: var(--spacing-md);
}
</style>