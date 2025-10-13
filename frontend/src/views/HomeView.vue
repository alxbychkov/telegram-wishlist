<script setup lang="ts">
import { ref, computed, onMounted, onActivated } from 'vue';
import { useRouter } from 'vue-router';
import { useWishlistStore } from '../stores/wishlist';
import { useTelegram } from '../composables/useTelegram';
import TopBar from '../components/common/TopBar.vue';
import LoadingSpinner from '../components/common/LoadingSpinner.vue';
import EmptyState from '../components/common/EmptyState.vue';

const router = useRouter();
const wishlistStore = useWishlistStore();
const { impact, notification } = useTelegram();

const wishlists = computed(() => wishlistStore.wishlists);
const showCreateModal = ref(false);

const newWishlist = ref({
  title: '',
  description: '',
});

onMounted(() => {
  wishlistStore.fetchMyWishlists();
});

// Обновляем список при возвращении на страницу
onActivated(() => {
  wishlistStore.refreshWishlists();
});

async function handleCreate() {
  const wishlist = await wishlistStore.createWishlist(newWishlist.value);

  if (wishlist) {
    showCreateModal.value = false;
    newWishlist.value = { title: '', description: '' };
    notification('success');
    router.push(`/wishlist/${wishlist.slug}`);
  } else {
    notification('error');
  }
}

function handleShowModal() {
  impact('light');
  showCreateModal.value = true;
}

function handleCloseModal() {
  impact('light');
  showCreateModal.value = false;
  newWishlist.value = { title: '', description: '' };
}

function openWishlist(slug: string) {
  impact('light');
  // Очищаем текущий вишлист перед переходом
  wishlistStore.clearCurrentWishlist();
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
</script>

<template>
  <div class="page">
    <div class="page-header">
      <h1 class="page-title">Мои вишлисты</h1>
    </div>

    <div class="page-content">
      <button
        class="btn btn-primary btn-block create-btn"
        @click="handleShowModal"
      >
        + Создать вишлист
      </button>

      <LoadingSpinner v-if="wishlistStore.isLoading && !wishlists.length" />

      <EmptyState v-else-if="!wishlists.length">
        <template #icon>🎁</template>
        <template #title>У вас пока нет вишлистов</template>
        <template #description>
          Создайте свой первый вишлист и добавьте туда желаемые подарки
        </template>
        <template #action>
          <button class="btn btn-primary" @click="handleShowModal">
            Создать вишлист
          </button>
        </template>
      </EmptyState>

      <ul v-else class="list">
        <li
          v-for="wishlist in wishlists"
          :key="wishlist.id"
          class="list-item"
          @click="openWishlist(wishlist.slug)"
        >
          <div class="flex justify-between items-center">
            <div>
              <h3>{{ wishlist.title }}</h3>
              <p class="text-hint wishlist-meta">
                {{ wishlist._count?.items || 0 }}
                {{
                  pluralize(
                    wishlist._count?.items || 0,
                    'подарок',
                    'подарка',
                    'подарков'
                  )
                }}
              </p>
            </div>
            <div>
              <span class="chevron">›</span>
            </div>
          </div>
        </li>
      </ul>
    </div>

    <div
      v-if="showCreateModal"
      class="modal-overlay"
      @click.self="handleCloseModal"
    >
      <div class="modal">
        <div class="modal-header">
          <h2 class="modal-title">Новый вишлист</h2>
        </div>

        <form @submit.prevent="handleCreate">
          <div class="form-group">
            <label class="form-label">Название</label>
            <input
              v-model="newWishlist.title"
              type="text"
              class="input"
              placeholder="Например: День рождения 2025"
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label">Описание (опционально)</label>
            <textarea
              v-model="newWishlist.description"
              class="textarea"
              placeholder="Добавьте описание..."
            ></textarea>
          </div>

          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-secondary"
              @click="handleCloseModal"
            >
              Отмена
            </button>
            <button
              type="submit"
              class="btn btn-primary"
              :disabled="wishlistStore.isLoading || !newWishlist.title"
            >
              <span v-if="wishlistStore.isLoading" class="spinner"></span>
              <span v-else>Создать</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.create-btn {
  margin-bottom: var(--spacing-lg);
}
.wishlist-meta {
  font-size: 14px;
  margin-top: 4px;
}

.chevron {
  font-size: 20px;
  color: var(--tg-theme-hint-color);
}
</style>
