<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useWishlistStore } from '../../stores/wishlist';
import { wishlistApi } from '../../api/wishlist.api';
import { useTelegram } from '../../composables/useTelegram';
import { useLocale } from '../../composables/useLocale';
import LoadingSpinner from '../../components/common/LoadingSpinner.vue';
import EmptyState from '../../components/common/EmptyState.vue';
import WishlistItemCard from '../../components/wishlist/WishlistItemCard.vue';
import WishlistItemModal from '../../components/wishlist/WishlistItemModal.vue';
import ShareButton from '../../components/wishlist/ShareButton.vue';
import type { WishlistItem } from '../../types';

const route = useRoute();
const router = useRouter();
const { t } = useLocale();
const wishlistStore = useWishlistStore();
const { impact, notification, showConfirm, showAlert } = useTelegram();

const slug = computed(() => route.params.slug as string);
const wishlist = computed(() => wishlistStore.currentWishlist);
const isOwner = computed(() => wishlist.value?.isOwner || false);

const showItemModal = ref(false);
const editingItem = ref<WishlistItem | null>(null);
const itemLoading = ref(false);

// Следим за изменением slug и перезагружаем данные
watch(
  slug,
  async (newSlug) => {
    if (newSlug) {
      await wishlistStore.fetchWishlistBySlug(newSlug, true);
    }
  },
  { immediate: true }
);

onMounted(async () => {
  // Принудительно загружаем вишлист
  await wishlistStore.fetchWishlistBySlug(slug.value, true);
});

onBeforeUnmount(() => {
  // Очищаем при уходе со страницы
  wishlistStore.clearCurrentWishlist();
});

async function handleAddItem() {
  impact('light');
  editingItem.value = null;
  showItemModal.value = true;
}

async function handleEditItem(item: WishlistItem) {
  editingItem.value = item;
  showItemModal.value = true;
}

async function handleDeleteItem(item: WishlistItem) {
  const confirmed = await showConfirm(t('item.deleteConfirm'));

  if (confirmed) {
    itemLoading.value = true;

    try {
      await wishlistApi.deleteItem(item.id);
      await wishlistStore.fetchWishlistBySlug(slug.value, true);
      notification('success');
      await showAlert(t('item.deleted'));
    } catch (err) {
      console.error('Delete item error:', err);
      notification('error');
      await showAlert(t('errors.generic'));
    } finally {
      itemLoading.value = false;
    }
  }
}

async function handleSubmitItem(data: any) {
  itemLoading.value = true;
  try {
    if (editingItem.value) {
      await wishlistApi.updateItem(editingItem.value.id, data);
    } else {
      await wishlistApi.createItem(wishlist.value!.id, data);
    }
    await wishlistStore.fetchWishlistBySlug(slug.value, true);
    showItemModal.value = false;
    editingItem.value = null;
    notification('success');
  } catch (err) {
    console.error('Submit item error:', err);
    notification('error');
  } finally {
    itemLoading.value = false;
  }
}

async function handleReserveItem(item: WishlistItem) {
  try {
    await wishlistApi.reserveItem(item.id);
    await wishlistStore.fetchWishlistBySlug(slug.value, true);
  } catch (err) {
    console.error('Reserve item error:', err);
    notification('error');
    await showAlert(t('errors.generic'));
  }
}

async function handleUnreserveItem(item: WishlistItem) {
  try {
    await wishlistApi.unreserveItem(item.id);
    await wishlistStore.fetchWishlistBySlug(slug.value, true);
  } catch (err) {
    console.error('Unreserve item error:', err);
    notification('error');
    await showAlert(t('favorite.unreserveError'));
  }
}

function handleEditWishlist() {
  impact('light');
  router.push(`/wishlist/${wishlist.value!.id}/edit`);
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <h1 v-if="wishlist?.title" class="page-title">{{ wishlist?.title }}</h1>
    </div>

    <div class="page-content">
      <LoadingSpinner v-if="wishlistStore.isLoading && !wishlist" />

      <template v-else-if="wishlist">
        <div class="wishlist-header">
          <div class="wishlist-info-card">
            <div class="wishlist-owner">
              {{
                wishlist.user?.firstName ||
                wishlist.user?.username ||
                $t('explore.anonymous')
              }}
            </div>

            <p v-if="wishlist.description" class="wishlist-description">
              {{ wishlist.description }}
            </p>
          </div>

          <div class="wishlist-actions">
            <ShareButton v-if="isOwner" :slug="wishlist.slug" />
            <button
              v-if="isOwner"
              class="btn btn-secondary btn-icon"
              @click="handleEditWishlist"
              :title="$t('profile.settings')"
            >
              ⚙️
            </button>
          </div>

          <button
            v-if="isOwner"
            class="btn btn-primary btn-block"
            @click="handleAddItem"
          >
            + {{ $t('item.add') }}
          </button>
        </div>

        <EmptyState v-if="!wishlist.items?.length">
          <template #icon>🎁</template>
          <template #title>
            {{ isOwner ? $t('wishlist.empty') : $t('wishlist.emptyGuest') }}
          </template>
          <template #description>
            {{
              isOwner
                ? $t('wishlist.emptyDescription')
                : $t('wishlist.emptyGuestDescription')
            }}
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
        <template #title>{{ $t('wishlist.notFound') }}</template>
        <template #description>{{
          $t('wishlist.notFoundDescription')
        }}</template>
        <template #action>
          <button class="btn btn-primary" @click="router.push('/home')">
            {{ $t('home.onHome') }}
          </button>
        </template>
      </EmptyState>
    </div>
  </div>
</template>

<style scoped>
.wishlist-header {
  margin-bottom: var(--spacing-lg);
}

.wishlist-info-card {
  background-color: var(--tg-theme-secondary-bg-color);
  border-radius: var(--border-radius);
  padding: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

.wishlist-owner {
  font-size: 13px;
  color: var(--tg-theme-hint-color);
  margin-bottom: var(--spacing-xs);
}

.wishlist-description {
  color: var(--tg-theme-text-color);
  line-height: 1.5;
  margin: 0;
}

.wishlist-actions {
  display: flex;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-md);
  align-items: center;
}

.btn-icon {
  width: 35px;
  height: 35px;
  padding: 5px;
  font-size: 20px;
  flex-shrink: 0;
  margin-left: auto;
}

.wishlist-items {
  margin-top: var(--spacing-md);
}
</style>
