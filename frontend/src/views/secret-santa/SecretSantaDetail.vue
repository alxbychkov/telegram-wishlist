<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useLocale } from '../../composables/useLocale';
import { secretSantaApi } from '../../api/secret-santa.api';
import { wishlistApi } from '../../api/wishlist.api';
import { telegram } from '../../utils/telegram';
import LoadingSpinner from '../../components/common/LoadingSpinner.vue';
import SecretSantaShareButton from '../../components/secret-santa/SecretSantaShareButton.vue';

import type {
  SecretSantaEventDetail,
  UpdateParticipantDto,
} from '../../types/secret-santa';
import { EventStatus, ParticipantStatus } from '../../types/secret-santa';
import type { Wishlist } from '../../types';

const route = useRoute();
const router = useRouter();
const { t } = useLocale();

const eventId = route.params.id as string;
const event = ref<SecretSantaEventDetail | null>(null);
const isCreator = ref(false);
const myPair = ref<any>(null);
const isLoading = ref(false);

const showSettingsModal = ref(false);
const showWishlistModal = ref(false);
const showExclusionsModal = ref(false);

const myWishlists = ref<Wishlist[]>([]);
const selectedWishlistId = ref<string | undefined>(undefined);
const selectedExclusions = ref<string[]>([]);

const myParticipation = computed(() => {
  if (!event.value) return null;
  return event.value.participants.find(
    (p) => p.user.id === telegram.user?.id.toString()
  );
});

const canDraw = computed(() => {
  if (!event.value || !isCreator.value) return false;
  if (
    event.value.status !== EventStatus.DRAFT &&
    event.value.status !== EventStatus.OPEN
  )
    return false;
  return (
    event.value.participants.filter(
      (p) => p.status === ParticipantStatus.CONFIRMED
    ).length >= 3
  );
});

const isActive = computed(() => {
  return event.value?.status === EventStatus.ACTIVE;
});

onMounted(async () => {
  await loadEvent();
  if (event.value?.allowWishlist) {
    await loadMyWishlists();
  }
});

async function loadEvent() {
  isLoading.value = true;
  try {
    const response = await secretSantaApi.getEvent(eventId);
    event.value = response.event;
    isCreator.value = response.isCreator;
    myPair.value = response.myPair;

    if (myParticipation.value) {
      selectedWishlistId.value = myParticipation.value.wishlistId || undefined;
      selectedExclusions.value = [...myParticipation.value.excludedUserIds];
    }
  } catch (err: any) {
    console.error('Load event error:', err);
    telegram.notificationOccurred('error');
    if (err.response?.status === 404 || err.response?.status === 403) {
      await telegram.showAlert(t('errors.notFound'));
      router.push('/secret-santa');
    }
  } finally {
    isLoading.value = false;
  }
}

async function loadMyWishlists() {
  try {
    const response = await wishlistApi.getMyWishlists();
    myWishlists.value = response.wishlists;
  } catch (err) {
    console.error('Load wishlists error:', err);
  }
}

async function handleDraw() {
  const confirmed = await telegram.showConfirm(
    t('secretSanta.drawPairs') + '?'
  );
  if (!confirmed) return;

  isLoading.value = true;
  try {
    await secretSantaApi.drawEvent(eventId);
    telegram.notificationOccurred('success');
    await telegram.showAlert(t('secretSanta.drawSuccess'));
    await loadEvent();
  } catch (err: any) {
    console.error('Draw error:', err);
    telegram.notificationOccurred('error');
    await telegram.showAlert(
      err.response?.data?.error || t('secretSanta.drawError')
    );
  } finally {
    isLoading.value = false;
  }
}

async function handleJoinEvent() {
  try {
    await secretSantaApi.joinEvent(eventId);
    telegram.notificationOccurred('success');
    await loadEvent();
  } catch (err: any) {
    console.error('Join error:', err);
    telegram.notificationOccurred('error');
    await telegram.showAlert(
      err.response?.data?.error || t('secretSanta.joinError')
    );
  }
}

async function handleSaveSettings() {
  const dto: UpdateParticipantDto = {
    wishlistId: selectedWishlistId.value,
    excludedUserIds: selectedExclusions.value,
  };

  try {
    await secretSantaApi.updateParticipant(eventId, dto);
    telegram.notificationOccurred('success');
    showSettingsModal.value = false;
    await loadEvent();
  } catch (err: any) {
    console.error('Update error:', err);
    telegram.notificationOccurred('error');
    await telegram.showAlert(err.response?.data?.error || t('errors.generic'));
  }
}

async function handleMarkAsBought() {
  const confirmed = await telegram.showConfirm(
    t('secretSanta.markAsBought') + '?'
  );
  if (!confirmed) return;

  try {
    await secretSantaApi.markAsBought(eventId);
    telegram.notificationOccurred('success');
    await loadEvent();
  } catch (err) {
    console.error('Mark bought error:', err);
    telegram.notificationOccurred('error');
  }
}

function openWishlist(slug: string) {
  telegram.impactOccurred('light');
  router.push(`/wishlist/${slug}`);
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function toggleExclusion(userId: string) {
  const index = selectedExclusions.value.indexOf(userId);
  if (index > -1) {
    selectedExclusions.value.splice(index, 1);
  } else {
    selectedExclusions.value.push(userId);
  }
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <h1 class="page-title">
        {{ event?.title || t('secretSanta.eventDetails') }}
      </h1>
    </div>

    <div class="page-content">
      <LoadingSpinner v-if="isLoading && !event" />

      <template v-else-if="event">
        <!-- Event Info Card -->
        <div class="event-info-card">
          <div class="event-info-header">
            <div
              class="event-status-badge"
              :class="`status-${event.status.toLowerCase()}`"
            >
              {{ t(`secretSanta.status.${event.status}`) }}
            </div>
          </div>

          <div v-if="event.description" class="event-description">
            {{ event.description }}
          </div>

          <div class="event-details">
            <div class="detail-item">
              <span class="detail-icon">👤</span>
              <span class="detail-label"
                >{{ t('secretSanta.organizer') }}:</span
              >
              <span class="detail-value">{{
                event.creator.firstName || event.creator.username
              }}</span>
            </div>

            <div class="detail-item">
              <span class="detail-icon">📅</span>
              <span class="detail-label"
                >{{ t('secretSanta.eventDate') }}:</span
              >
              <span class="detail-value">{{
                formatDate(event.eventDate)
              }}</span>
            </div>

            <div v-if="event.priceLimit" class="detail-item">
              <span class="detail-icon">💰</span>
              <span class="detail-label"
                >{{ t('secretSanta.priceLimit') }}:</span
              >
              <span class="detail-value">{{ event.priceLimit }}₽</span>
            </div>

            <div class="detail-item">
              <span class="detail-icon">👥</span>
              <span class="detail-label"
                >{{ t('secretSanta.participants') }}:</span
              >
              <span class="detail-value">{{ event.participants.length }}</span>
            </div>
          </div>

          <div v-if="isCreator" class="event-actions">
            <SecretSantaShareButton
              :event-id="event.id"
              :event-title="event.title"
            />
          </div>
        </div>

        <!-- My Pair (если жеребьевка проведена) -->
        <div v-if="isActive && myPair" class="my-pair-card">
          <h3 class="section-title">{{ t('secretSanta.yourRecipient') }}</h3>

          <div class="recipient-info">
            <div class="recipient-avatar">
              {{ myPair.receiver.user.firstName?.charAt(0) || '?' }}
            </div>
            <div class="recipient-details">
              <div class="recipient-name">
                {{
                  myPair.receiver.user.firstName ||
                  myPair.receiver.user.username
                }}
              </div>
              <div v-if="myPair.receiver.wishlist" class="recipient-wishlist">
                <button
                  class="btn btn-primary btn-sm"
                  @click="openWishlist(myPair.receiver.wishlist.slug)"
                >
                  {{ t('secretSanta.openWishlist') }}
                </button>
              </div>
            </div>
          </div>

          <div class="gift-status">
            <button
              v-if="!myParticipation?.hasBought"
              class="btn btn-secondary btn-block"
              @click="handleMarkAsBought"
            >
              {{ t('secretSanta.markAsBought') }}
            </button>
            <div v-else class="bought-badge">
              {{ t('secretSanta.marked') }}
            </div>
          </div>
        </div>

        <!-- Participant Settings -->
        <div v-if="myParticipation && !isActive" class="settings-card">
          <h3 class="section-title">{{ t('secretSanta.mySettings') }}</h3>

          <div class="setting-item" v-if="event.allowWishlist">
            <div class="setting-info">
              <span class="setting-label">{{
                t('secretSanta.myWishlist')
              }}</span>
              <span class="setting-value">
                {{
                  myParticipation.wishlist?.title || t('secretSanta.noWishlist')
                }}
              </span>
            </div>
            <button
              class="btn btn-secondary btn-sm"
              @click="showWishlistModal = true"
            >
              {{ t('common.edit') }}
            </button>
          </div>

          <div class="setting-item" v-if="event.allowExclusions">
            <div class="setting-info">
              <span class="setting-label">{{
                t('secretSanta.exclusions')
              }}</span>
              <span class="setting-value">
                {{
                  myParticipation.excludedUserIds.length ||
                  t('secretSanta.noExclusions')
                }}
              </span>
            </div>
            <button
              class="btn btn-secondary btn-sm"
              @click="showExclusionsModal = true"
            >
              {{ t('common.edit') }}
            </button>
          </div>
        </div>

        <!-- Participants List -->
        <div class="participants-section">
          <h3 class="section-title">
            {{ t('secretSanta.participantsList') }} ({{
              event.participants.length
            }})
          </h3>

          <ul class="participants-list">
            <li
              v-for="participant in event.participants"
              :key="participant.id"
              class="participant-item"
            >
              <div class="participant-avatar">
                {{ participant.user.firstName?.charAt(0) || '?' }}
              </div>
              <div class="participant-info">
                <div class="participant-name">
                  {{ participant.user.firstName || participant.user.username }}
                </div>
                <div
                  v-if="participant.hasBought && isActive"
                  class="participant-status"
                >
                  ✓ {{ t('secretSanta.bought') }}
                </div>
              </div>
              <div
                v-if="participant.wishlist"
                class="participant-wishlist-badge"
              >
                🎁
              </div>
            </li>
          </ul>
        </div>

        <!-- Draw Button (только для создателя) -->
        <div v-if="isCreator && !isActive" class="draw-section">
          <button
            class="btn btn-primary btn-block btn-lg"
            :disabled="!canDraw"
            @click="handleDraw"
          >
            {{ t('secretSanta.drawPairs') }}
          </button>
          <p v-if="!canDraw" class="draw-hint">
            {{ t('secretSanta.minParticipants') }}
          </p>
        </div>

        <!-- Join Button (если не участник) -->
        <div v-if="!myParticipation" class="join-section">
          <button
            class="btn btn-primary btn-block btn-lg"
            @click="handleJoinEvent"
          >
            {{ t('secretSanta.join') }}
          </button>
        </div>

        <!-- Statistics (для создателя после жеребьевки) -->
        <div v-if="isCreator && isActive" class="statistics-card">
          <h3 class="section-title">{{ t('secretSanta.statistics') }}</h3>
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-value">{{ event.participants.length }}</div>
              <div class="stat-label">
                {{ t('secretSanta.totalParticipants') }}
              </div>
            </div>
            <div class="stat-item">
              <div class="stat-value">
                {{ event.participants.filter((p) => p.hasBought).length }}
              </div>
              <div class="stat-label">{{ t('secretSanta.boughtGifts') }}</div>
            </div>
          </div>
        </div>

        <!-- Wishlist Selection Modal -->
        <div
          v-if="showWishlistModal"
          class="modal-overlay"
          @click.self="showWishlistModal = false"
        >
          <div class="modal">
            <div class="modal-header">
              <h2 class="modal-title">{{ t('secretSanta.selectWishlist') }}</h2>
            </div>

            <div class="wishlist-selection">
              <button
                :class="['wishlist-option', { active: !selectedWishlistId }]"
                @click="selectedWishlistId = undefined"
              >
                <span>{{ t('secretSanta.noWishlist') }}</span>
                <span v-if="!selectedWishlistId" class="option-check">✓</span>
              </button>

              <button
                v-for="wishlist in myWishlists"
                :key="wishlist.id"
                :class="[
                  'wishlist-option',
                  { active: selectedWishlistId === wishlist.id },
                ]"
                @click="selectedWishlistId = wishlist.id"
              >
                <span>{{ wishlist.title }}</span>
                <span
                  v-if="selectedWishlistId === wishlist.id"
                  class="option-check"
                  >✓</span
                >
              </button>
            </div>

            <div class="modal-footer">
              <button
                class="btn btn-secondary"
                @click="showWishlistModal = false"
              >
                {{ t('common.cancel') }}
              </button>
              <button class="btn btn-primary" @click="handleSaveSettings">
                {{ t('common.save') }}
              </button>
            </div>
          </div>
        </div>

        <!-- Exclusions Modal -->
        <div
          v-if="showExclusionsModal"
          class="modal-overlay"
          @click.self="showExclusionsModal = false"
        >
          <div class="modal">
            <div class="modal-header">
              <h2 class="modal-title">{{ t('secretSanta.exclusions') }}</h2>
              <p class="modal-description">
                {{ t('secretSanta.exclusionsDescription') }}
              </p>
            </div>

            <div class="exclusions-list">
              <button
                v-for="participant in event.participants.filter(
                  (p) => p.user.id !== telegram.user?.id.toString()
                )"
                :key="participant.id"
                :class="[
                  'exclusion-option',
                  { active: selectedExclusions.includes(participant.user.id) },
                ]"
                @click="toggleExclusion(participant.user.id)"
              >
                <div class="exclusion-info">
                  <div class="exclusion-avatar">
                    {{ participant.user.firstName?.charAt(0) || '?' }}
                  </div>
                  <span>{{
                    participant.user.firstName || participant.user.username
                  }}</span>
                </div>
                <span
                  v-if="selectedExclusions.includes(participant.user.id)"
                  class="option-check"
                  >✓</span
                >
              </button>
            </div>

            <div class="modal-footer">
              <button
                class="btn btn-secondary"
                @click="showExclusionsModal = false"
              >
                {{ t('common.cancel') }}
              </button>
              <button class="btn btn-primary" @click="handleSaveSettings">
                {{ t('common.save') }}
              </button>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.page {
  min-height: 100vh;
  padding-top: 80px;
  padding-bottom: var(--spacing-md);
}

.in-telegram .page {
  padding-top: 120px;
}

.page-content {
  padding: 0 var(--spacing-md);
}

.event-info-card,
.my-pair-card,
.settings-card,
.participants-section,
.statistics-card {
  background: rgba(var(--tg-theme-secondary-bg-rgb, 244, 244, 245), 0.6);
  backdrop-filter: blur(10px);
  border-radius: var(--border-radius);
  padding: var(--spacing-md);
  margin-bottom: var(--spacing-md);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.event-info-header {
  display: flex;
  justify-content: flex-end;
  margin-bottom: var(--spacing-md);
}

.event-status-badge {
  font-size: 11px;
  padding: 6px 12px;
  border-radius: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status-draft,
.status-open {
  background: rgba(156, 163, 175, 0.2);
  color: #6b7280;
}

.status-active {
  background: rgba(34, 197, 94, 0.2);
  color: #22c55e;
}

.status-completed {
  background: rgba(59, 130, 246, 0.2);
  color: #3b82f6;
}

.event-description {
  color: var(--tg-theme-text-color);
  margin-bottom: var(--spacing-md);
  line-height: 1.5;
}

.event-details {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-md);
}

.detail-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  font-size: 14px;
}

.detail-icon {
  font-size: 16px;
}

.detail-label {
  color: var(--tg-theme-hint-color);
}

.detail-value {
  font-weight: 500;
  margin-left: auto;
}

.event-actions {
  display: flex;
  gap: var(--spacing-sm);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 var(--spacing-md) 0;
  color: var(--tg-theme-text-color);
}

.my-pair-card {
  background: linear-gradient(
    135deg,
    rgba(var(--tg-theme-button-color-rgb, 36, 129, 204), 0.1) 0%,
    rgba(var(--tg-theme-button-color-rgb, 36, 129, 204), 0.05) 100%
  );
  border: 2px solid rgba(var(--tg-theme-button-color-rgb, 36, 129, 204), 0.3);
}

.recipient-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

.recipient-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(
    135deg,
    var(--tg-theme-button-color) 0%,
    #1a6bb5 100%
  );
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 600;
  color: white;
  flex-shrink: 0;
}

.recipient-details {
  flex: 1;
}

.recipient-name {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: var(--spacing-xs);
}

.gift-status {
  margin-top: var(--spacing-md);
}

.bought-badge {
  text-align: center;
  padding: var(--spacing-md);
  background: rgba(34, 197, 94, 0.2);
  color: #22c55e;
  border-radius: var(--border-radius-sm);
  font-weight: 600;
}

.settings-card {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-sm);
  background: rgba(var(--tg-theme-bg-rgb, 255, 255, 255), 0.5);
  border-radius: var(--border-radius-sm);
}

.setting-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.setting-label {
  font-weight: 500;
  font-size: 14px;
}

.setting-value {
  font-size: 13px;
  color: var(--tg-theme-hint-color);
}

.participants-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  list-style: none;
  padding: 0;
  margin: 0;
}

.participant-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm);
  background: rgba(var(--tg-theme-bg-rgb, 255, 255, 255), 0.5);
  border-radius: var(--border-radius-sm);
}

.participant-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(
    135deg,
    var(--tg-theme-button-color) 0%,
    #1a6bb5 100%
  );
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 600;
  color: white;
  flex-shrink: 0;
}

.participant-info {
  flex: 1;
  min-width: 0;
}

.participant-name {
  font-weight: 500;
  font-size: 14px;
}

.participant-status {
  font-size: 12px;
  color: #22c55e;
  margin-top: 2px;
}

.participant-wishlist-badge {
  font-size: 18px;
}

.draw-section,
.join-section {
  margin-top: var(--spacing-lg);
}

.draw-hint {
  margin-top: var(--spacing-sm);
  text-align: center;
  font-size: 13px;
  color: var(--tg-theme-hint-color);
}

.statistics-card {
  background: linear-gradient(
    135deg,
    rgba(59, 130, 246, 0.1) 0%,
    rgba(59, 130, 246, 0.05) 100%
  );
  border: 2px solid rgba(59, 130, 246, 0.3);
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-md);
}

.stat-item {
  text-align: center;
  padding: var(--spacing-md);
  background: rgba(var(--tg-theme-bg-rgb, 255, 255, 255), 0.5);
  border-radius: var(--border-radius-sm);
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: var(--tg-theme-button-color);
  margin-bottom: var(--spacing-xs);
}

.stat-label {
  font-size: 12px;
  color: var(--tg-theme-hint-color);
}

.modal-description {
  font-size: 14px;
  color: var(--tg-theme-hint-color);
  margin-top: var(--spacing-xs);
}

.wishlist-selection,
.exclusions-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
  margin-bottom: var(--spacing-lg);
  max-height: 400px;
  overflow-y: auto;
}

.wishlist-option,
.exclusion-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-md);
  background: rgba(var(--tg-theme-secondary-bg-rgb, 244, 244, 245), 0.5);
  border: 2px solid transparent;
  border-radius: var(--border-radius-sm);
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
  font-size: 14px;
  text-align: left;
}

.wishlist-option:hover,
.exclusion-option:hover {
  background: rgba(var(--tg-theme-secondary-bg-rgb, 244, 244, 245), 0.7);
}

.wishlist-option.active,
.exclusion-option.active {
  border-color: var(--tg-theme-button-color);
  background: rgba(var(--tg-theme-button-color-rgb, 36, 129, 204), 0.1);
}

.exclusion-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.exclusion-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(
    135deg,
    var(--tg-theme-button-color) 0%,
    #1a6bb5 100%
  );
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  color: white;
}

.option-check {
  font-size: 18px;
  color: var(--tg-theme-button-color);
}
</style>
