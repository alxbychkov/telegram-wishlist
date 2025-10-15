<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { wishlistApi } from '../api/wishlist.api';
import type { ReservationWithItem } from '../types';
import { telegram } from '../utils/telegram';
import TopBar from '../components/common/TopBar.vue';
import LoadingSpinner from '../components/common/LoadingSpinner.vue';
import EmptyState from '../components/common/EmptyState.vue';
import ReservedItemCard from '../components/wishlist/ReservedItemCard.vue';

const reservations = ref<ReservationWithItem[]>([]);
const isLoading = ref(false);

onMounted(async () => {
  await loadReservations();
});

async function loadReservations() {
  isLoading.value = true;
  try {
    const response = await wishlistApi.getMyReservations();
    reservations.value = response.reservations;
  } catch (err) {
    console.error('Load reservations error:', err);
    telegram.notificationOccurred('error');
  } finally {
    isLoading.value = false;
  }
}

async function handleUnreserve(itemId: string) {
  const confirmed = await telegram.showConfirm(
    'Отменить бронирование этого подарка?'
  );

  if (confirmed) {
    try {
      await wishlistApi.unreserveItem(itemId);
      telegram.notificationOccurred('success');
      await loadReservations();
    } catch (err) {
      console.error('Unreserve error:', err);
      telegram.notificationOccurred('error');
      await telegram.showAlert('Ошибка при отмене бронирования');
    }
  }
}
</script>

<template>
  <div class="page">
        <div class="page-header">
      <h1 class="page-title">Выбранные подарки</h1>
    </div>

    <div class="page-content">
      <LoadingSpinner v-if="isLoading" />

      <EmptyState v-else-if="!reservations.length">
        <template #icon>❤️</template>
        <template #title>У вас нет забронированных подарков</template>
        <template #description>
          Когда вы забронируете подарок из чьего-то вишлиста, он появится здесь
        </template>
      </EmptyState>

      <div v-else class="reservations-list">
        <ReservedItemCard
          v-for="reservation in reservations"
          :key="reservation.id"
          :reservation="reservation"
          @unreserve="handleUnreserve"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>
