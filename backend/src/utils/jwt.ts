import jwt from 'jsonwebtoken'
import { type AuthUser } from '../types'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
const JWT_EXPIRES_IN = '30d' // 30 дней

export interface JwtPayload {
  userId: string
  telegramId: string
}

/**
 * Создает JWT токен для пользователя
 */
export function generateToken(user: AuthUser): string {
  const payload: JwtPayload = {
    userId: user.id,
    telegramId: user.telegramId.toString()
  }

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN
  })
}

/**
 * Верифицирует JWT токен
 */
export function verifyToken(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload
    return decoded
  } catch (error) {
    console.error('JWT verification failed:', error)
    return null
  }
}