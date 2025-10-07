import { nanoid } from 'nanoid'

export function generateSlug(length: number = 8): string {
  // Используем nanoid для генерации коротких уникальных ID
  // Алфавит без похожих символов (0/O, 1/l/I)
  const alphabet = '23456789abcdefghjkmnpqrstuvwxyz'
  return nanoid(length).toLowerCase()
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]{6,12}$/.test(slug)
}