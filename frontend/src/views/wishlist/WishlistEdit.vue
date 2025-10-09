<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useWishlistStore } from '../../stores/wishlist'
import { useTelegram } from '../../composables/useTelegram'
import AppHeader from '../../components/common/AppHeader.vue'
import LoadingSpinner from '../../components/common/LoadingSpinner.vue'
import type { UpdateWishlistDto } from '../../types'

const route = useRoute()
const router = useRouter()
const wishlistStore = useWishlistStore()
const { showConfirm, showAlert, haptic } = useTelegram()

const wishlistId = route.params.id as string
const wishlist = computed(() => wishlistStore.currentWishlist)

const formData = ref<UpdateWishlistDto>({
  title: '',
  description: '',
  isPublic: true
})

const loading = ref(false)

onMounted(async () => {
  const found = wishlistStore.wishlists.find(w => w.id === wishlistId)
  
  if (found) {
    wishlistStore.currentWishlist = found
    formData.value = {
      title: found.title,
      description: found.description || '',
      isPublic: found.isPublic
    }
  } else {
    router.push('/')
  }
})

async function handleSubmit() {
  loading.value = true
  try {
    await wishlistStore.updateWishlist(wishlistId, formData.value)
    haptic.notification('success')
    router.push(`/wishlist/${wishlist.value!.slug}`)
  } catch (err) {
    console.error('Update wishlist error:', err)
    haptic.notification('error')
  } finally {
    loading.value = false
  }
}

async function handleDelete() {
  const confirmed = await showConfirm('Удалить вишлист навсегда? Это действие нельзя отменить.')
  
  if (!confirmed) return

  loading.value = true
  try {
    const success = await wishlistStore.deleteWishlist(wishlistId)
    if (success) {
      haptic.notification('success')
      await showAlert('Вишлист удален')
      // Обновляем список и переходим на главную
      await wishlistStore.refreshWishlists()
      router.push('/')
    }
  } catch (err) {
    console.error('Delete wishlist error:', err)
    haptic.notification('error')
    await showAlert('Ошибка при удалении')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <AppHeader title="Настройки вишлиста" />

    <div class="container">
      <LoadingSpinner v-if="!wishlist" />
      
      <form v-else @submit.prevent="handleSubmit" class="edit-form">
        <div class="form-group">
          <label class="form-label">Название</label>
          <input 
            v-model="formData.title"
            type="text"
            class="input"
            placeholder="Название вишлиста"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">Описание</label>
          <textarea 
            v-model="formData.description"
            class="textarea"
            placeholder="Добавьте описание..."
          ></textarea>
        </div>

        <div class="form-group">
          <label class="form-checkbox">
            <input 
              v-model="formData.isPublic"
              type="checkbox"
            />
            <span>Публичный вишлист</span>
          </label>
          <p class="form-hint">
            Если выключено, вишлист будет доступен только по ссылке
          </p>
        </div>

        <div class="form-actions">
          <button 
            type="submit"
            class="btn btn-primary"
            :disabled="loading || !formData.title"
          >
            <span v-if="loading" class="spinner"></span>
            <span v-else>Сохранить</span>
          </button>
        </div>

        <div class="danger-zone">
          <h3 class="danger-zone-title">Опасная зона</h3>
          <p class="danger-zone-description">
            Удаление вишлиста необратимо. Все подарки и бронирования будут удалены.
          </p>
          <button 
            type="button"
            class="btn btn-danger"
            :disabled="loading"
            @click="handleDelete"
          >
            Удалить вишлист
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.edit-form {
  max-width: 500px;
}

.form-checkbox {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  cursor: pointer;
  user-select: none;
}

.form-checkbox input[type="checkbox"] {
  width: 20px;
  height: 20px;
  cursor: pointer;
}

.form-checkbox span {
  font-weight: 500;
}

.form-hint {
  margin-top: var(--spacing-xs);
  font-size: 14px;
  color: var(--tg-theme-hint-color);
}

.form-actions {
  margin-top: var(--spacing-xl);
}

.danger-zone {
  margin-top: var(--spacing-xl);
  padding: var(--spacing-lg);
  background-color: rgba(239, 68, 68, 0.1);
  border-radius: var(--border-radius);
}

.danger-zone-title {
  font-size: 18px;
  font-weight: 600;
  color: #ef4444;
  margin-bottom: var(--spacing-sm);
}

.danger-zone-description {
  font-size: 14px;
  color: var(--tg-theme-hint-color);
  margin-bottom: var(--spacing-md);
}
</style>