import { ref, computed } from 'vue';
import { secretSantaApi } from '../api/secret-santa.api';
import type { SecretSantaEvent } from '../types/secret-santa';
import { EventStatus } from '../types/secret-santa';

export function useSecretSanta() {
  const events = ref<SecretSantaEvent[]>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  async function loadEvents() {
    isLoading.value = true;
    error.value = null;

    try {
      const response = await secretSantaApi.getMyEvents();
      events.value = response.events;
    } catch (err: any) {
      error.value = err.message;
      console.error('Load events error:', err);
    } finally {
      isLoading.value = false;
    }
  }

  const activeEvents = computed(() =>
    events.value.filter((e) => e.status === EventStatus.ACTIVE)
  );

  const upcomingEvents = computed(() =>
    events.value.filter(
      (e) => e.status === EventStatus.DRAFT || e.status === EventStatus.OPEN
    )
  );

  const completedEvents = computed(() =>
    events.value.filter(
      (e) =>
        e.status === EventStatus.COMPLETED || e.status === EventStatus.REVEALED
    )
  );

  return {
    events,
    isLoading,
    error,
    activeEvents,
    upcomingEvents,
    completedEvents,
    loadEvents,
  };
}
