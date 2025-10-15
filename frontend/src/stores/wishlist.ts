import { defineStore } from 'pinia';
import { ref } from 'vue';
import { wishlistApi } from '../api/wishlist.api';
import type { Wishlist, CreateWishlistDto, UpdateWishlistDto } from '../types';

export const useWishlistStore = defineStore('wishlist', () => {
  const wishlists = ref<Wishlist[]>([]);
  const currentWishlist = ref<Wishlist | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  async function fetchMyWishlists(forceRefresh = false) {
    // Если уже загружали и не требуется обновление - пропускаем
    if ((wishlists.value.length > 0 && !forceRefresh) || isLoading.value) return;
    isLoading.value = true;
    error.value = null;

    try {
      const response = await wishlistApi.getMyWishlists();
      wishlists.value = response.wishlists;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Ошибка загрузки вишлистов';
      console.error('Fetch wishlists error:', err);
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchWishlistBySlug(slug: string, forceRefresh = false) {
    // Проверяем кеш только если не требуется обновление
    if (!forceRefresh && currentWishlist.value?.slug === slug) {
      return currentWishlist.value;
    }

    // Очищаем текущий вишлист перед загрузкой нового
    currentWishlist.value = null;

    isLoading.value = true;
    error.value = null;

    try {
      const response = await wishlistApi.getWishlistBySlug(slug);
      currentWishlist.value = response.wishlist;
      return response.wishlist;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Вишлист не найден';
      console.error('Fetch wishlist error:', err);
      currentWishlist.value = null;
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  async function createWishlist(dto: CreateWishlistDto) {
    isLoading.value = true;
    error.value = null;

    try {
      const response = await wishlistApi.createWishlist(dto);
      wishlists.value.unshift(response.wishlist);
      return response.wishlist;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Ошибка создания вишлиста';
      console.error('Create wishlist error:', err);
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  async function updateWishlist(id: string, dto: UpdateWishlistDto) {
    isLoading.value = true;
    error.value = null;

    try {
      const response = await wishlistApi.updateWishlist(id, dto);
      const index = wishlists.value.findIndex((w) => w.id === id);
      if (index !== -1) {
        wishlists.value[index] = response.wishlist;
      }
      if (currentWishlist.value?.id === id) {
        currentWishlist.value = response.wishlist;
      }
      return response.wishlist;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Ошибка обновления вишлиста';
      console.error('Update wishlist error:', err);
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  async function deleteWishlist(id: string) {
    isLoading.value = true;
    error.value = null;

    try {
      await wishlistApi.deleteWishlist(id);
      wishlists.value = wishlists.value.filter((w) => w.id !== id);
      if (currentWishlist.value?.id === id) {
        currentWishlist.value = null;
      }
      return true;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Ошибка удаления вишлиста';
      console.error('Delete wishlist error:', err);
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  function clearCurrentWishlist() {
    currentWishlist.value = null;
  }

  function refreshWishlists() {
    return fetchMyWishlists(true);
  }

  return {
    wishlists,
    currentWishlist,
    isLoading,
    error,
    fetchMyWishlists,
    fetchWishlistBySlug,
    createWishlist,
    updateWishlist,
    deleteWishlist,
    clearCurrentWishlist,
    refreshWishlists,
  };
});
