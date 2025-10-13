<script setup lang="ts">
import { ref, onMounted } from 'vue'
// import { useRouter } from 'vue-router'
// import { wishlistApi } from '../api/wishlist.api'
// import { telegram } from '../utils/telegram'
import LoadingSpinner from '../components/common/LoadingSpinner.vue'
import EmptyState from '../components/common/EmptyState.vue'
// import type { WishlistItem } from '../types'

// const router = useRouter()
// const reservedItems = ref<WishlistItem[]>([])
const isLoading = ref(false)

onMounted(async () => {
  // TODO: Добавить endpoint для получения забронированных подарков
  // Пока заглушка
  isLoading.value = true
  setTimeout(() => {
    isLoading.value = false
  }, 500)
})
</script>

<template>
  <div class="page">
    <div class="page-header">
      <h1 class="page-title">Избранное</h1>
    </div>

    <div class="page-content">
      <LoadingSpinner v-if="isLoading" />
      
      <EmptyState v-else>
        <template #icon>❤️</template>
        <template #title>Здесь будут забронированные подарки</template>
        <template #description>
          Когда вы забронируете подарок из чьего-то вишлиста, он появится здесь
        </template>
      </EmptyState>
    </div>
  </div>
</template>

<style scoped></style>