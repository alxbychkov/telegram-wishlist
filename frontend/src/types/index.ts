export interface User {
  id: string
  telegramId: string
  username?: string
  firstName?: string
  lastName?: string
  photoUrl?: string
  createdAt?: string
}

export interface Wishlist {
  id: string
  slug: string
  title: string
  description?: string
  isPublic: boolean
  createdAt: string
  updatedAt: string
  userId: string
  user?: {
    firstName?: string
    username?: string
  }
  items?: WishlistItem[]
  isOwner?: boolean
  _count?: {
    items: number
  }
}

export interface WishlistItem {
  id: string
  title: string
  description?: string
  url?: string
  imageUrl?: string
  price?: number
  priority: 0 | 1 | 2 // 0-low, 1-medium, 2-high
  createdAt: string
  updatedAt: string
  wishlistId: string
  isReserved: boolean
  isReservedByMe: boolean
}

export interface WishlistView {
  id: string
  createdAt: string
  updatedAt: string
  wishlist: {
    id: string
    slug: string
    title: string
    description?: string
    createdAt: string
    user?: {
      firstName?: string
      username?: string
    }
    _count: {
      items: number
    }
  }
}

export interface ParsedUrlData {
  title?: string;
  description?: string;
  price?: number;
  imageUrl?: string;
  siteName?: string;
}

export interface ReservationWithItem {
  id: string
  createdAt: string
  item: WishlistItem & {
    wishlist: {
      id: string
      slug: string
      title: string
      user?: {
        firstName?: string
        username?: string
      }
    }
  }
}

export interface CreateWishlistDto {
  title: string
  description?: string
  isPublic?: boolean
}

export interface UpdateWishlistDto {
  title?: string
  description?: string
  isPublic?: boolean
}

export interface CreateWishlistItemDto {
  title: string
  description?: string
  url?: string
  imageUrl?: string
  price?: number
  priority?: 0 | 1 | 2
}

export interface UpdateWishlistItemDto {
  title?: string
  description?: string
  url?: string
  imageUrl?: string
  price?: number
  priority?: 0 | 1 | 2
}

export enum Priority {
  Low = 0,
  Medium = 1,
  High = 2
}

export const PriorityLabels = {
  [Priority.Low]: 'priorityLow',
  [Priority.Medium]: 'priorityMedium',
  [Priority.High]: 'priorityHigh'
}

export const PriorityColors = {
  [Priority.Low]: 'text-gray-500',
  [Priority.Medium]: 'text-yellow-500',
  [Priority.High]: 'text-red-500'
}