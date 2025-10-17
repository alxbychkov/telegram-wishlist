export enum EventStatus {
  DRAFT = 'DRAFT',
  OPEN = 'OPEN',
  DRAWING = 'DRAWING',
  ACTIVE = 'ACTIVE',
  REVEALED = 'REVEALED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum ParticipantStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  DECLINED = 'DECLINED',
  REMOVED = 'REMOVED',
}

export interface SecretSantaEvent {
  id: string
  title: string
  description?: string
  eventDate: string
  priceLimit?: number
  status: EventStatus
  revealDate?: string
  allowWishlist: boolean
  allowExclusions: boolean
  notificationsEnabled: boolean
  isPremium: boolean
  createdAt: string
  updatedAt: string
  creatorId: string
  creator: {
    firstName?: string
    username?: string
  }
  _count?: {
    participants: number
  }
}

export interface SecretSantaParticipant {
  id: string
  eventId: string
  userId: string
  status: ParticipantStatus
  joinedAt: string
  wishlistId?: string
  excludedUserIds: string[]
  hasBought: boolean
  boughtAt?: string
  user: {
    id: string
    firstName?: string
    username?: string
    photoUrl?: string
  }
  wishlist?: {
    slug: string
    title: string
  }
}

export interface SecretSantaPair {
  id: string
  eventId: string
  giverId: string
  receiverId: string
  createdAt: string
  receiver: {
    user: {
      firstName?: string
      username?: string
    }
    wishlist?: {
      slug: string
      title: string
    }
  }
}

export interface SecretSantaEventDetail extends SecretSantaEvent {
  participants: SecretSantaParticipant[]
  pairs?: SecretSantaPair[]
}

export interface CreateSecretSantaEventDto {
  title: string
  description?: string
  eventDate: string
  priceLimit?: number
  allowWishlist?: boolean
  allowExclusions?: boolean
}

export interface UpdateParticipantDto {
  excludedUserIds?: string[]
  wishlistId?: string
}