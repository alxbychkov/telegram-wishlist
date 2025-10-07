import { z } from 'zod'

// Zod схемы для валидации
export const CreateWishlistSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  isPublic: z.boolean().default(true),
})

export const UpdateWishlistSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  isPublic: z.boolean().optional(),
})

export const CreateWishlistItemSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  url: z.string().url().optional().or(z.literal('')),
  imageUrl: z.string().url().optional().or(z.literal('')),
  price: z.number().positive().optional(),
  priority: z.number().int().min(0).max(2).default(0),
})

export const UpdateWishlistItemSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  url: z.string().url().optional().or(z.literal('')),
  imageUrl: z.string().url().optional().or(z.literal('')),
  price: z.number().positive().optional(),
  priority: z.number().int().min(0).max(2).optional(),
})

// TypeScript типы
export type CreateWishlistDto = z.infer<typeof CreateWishlistSchema>
export type UpdateWishlistDto = z.infer<typeof UpdateWishlistSchema>
export type CreateWishlistItemDto = z.infer<typeof CreateWishlistItemSchema>
export type UpdateWishlistItemDto = z.infer<typeof UpdateWishlistItemSchema>

export interface AuthUser {
  id: string
  telegramId: bigint
  username?: string
  firstName?: string
}