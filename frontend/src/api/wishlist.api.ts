import { api } from './axios';
import type {
  Wishlist,
  CreateWishlistDto,
  UpdateWishlistDto,
  CreateWishlistItemDto,
  UpdateWishlistItemDto,
  WishlistItem,
  ParsedUrlData,
  ReservationWithItem,
  WishlistView,
} from '../types';

export const wishlistApi = {
  // Wishlists
  async getMyWishlists(): Promise<{ wishlists: Wishlist[] }> {
    const { data } = await api.get<{ wishlists: Wishlist[] }>('/wishlists/my');
    return data;
  },

  async getWishlistBySlug(slug: string): Promise<{ wishlist: Wishlist }> {
    const { data } = await api.get<{ wishlist: Wishlist }>(
      `/wishlists/${slug}`
    );
    return data;
  },

  async createWishlist(
    dto: CreateWishlistDto
  ): Promise<{ wishlist: Wishlist }> {
    const { data } = await api.post<{ wishlist: Wishlist }>('/wishlists', dto);
    return data;
  },

  async updateWishlist(
    id: string,
    dto: UpdateWishlistDto
  ): Promise<{ wishlist: Wishlist }> {
    const { data } = await api.put<{ wishlist: Wishlist }>(
      `/wishlists/${id}`,
      dto
    );
    return data;
  },

  async deleteWishlist(id: string): Promise<void> {
    await api.delete(`/wishlists/${id}`);
  },

  // Items
  async createItem(
    wishlistId: string,
    dto: CreateWishlistItemDto
  ): Promise<{ item: WishlistItem }> {
    const { data } = await api.post<{ item: WishlistItem }>(
      `/wishlists/${wishlistId}/items`,
      dto
    );
    return data;
  },

  async updateItem(
    id: string,
    dto: UpdateWishlistItemDto
  ): Promise<{ item: WishlistItem }> {
    const { data } = await api.put<{ item: WishlistItem }>(
      `/wishlists/items/${id}`,
      dto
    );
    return data;
  },

  async deleteItem(id: string): Promise<void> {
    await api.delete(`/wishlists/items/${id}`);
  },

  // Reservations
  async reserveItem(id: string): Promise<void> {
    await api.post(`/wishlists/items/${id}/reserve`);
  },

  async unreserveItem(id: string): Promise<void> {
    await api.delete(`/wishlists/items/${id}/reserve`);
  },

  // URL Parser
  async parseUrl(url: string): Promise<{ data: ParsedUrlData }> {
    const { data } = await api.post<{ data: ParsedUrlData }>(
      '/parser/parse-url',
      { url }
    );
    return data;
  },

  // Reservations
  async getMyReservations(): Promise<{ reservations: ReservationWithItem[] }> {
    const { data } = await api.get<{ reservations: ReservationWithItem[] }>(
      '/reservations/my'
    );
    return data;
  },

  // History
  async getViewedWishlists(): Promise<{ views: WishlistView[] }> {
    const { data } = await api.get<{ views: WishlistView[] }>(
      '/history/viewed'
    );
    return data;
  },
};
