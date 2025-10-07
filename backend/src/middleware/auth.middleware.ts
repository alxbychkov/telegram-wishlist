import { Context, Next } from 'hono'
import { prisma } from '../utils/prisma'
import { verifyToken } from '../utils/jwt'
import { UnauthorizedError } from '../utils/errors'

/**
 * Middleware для проверки JWT токена
 * Обязательная аутентификация
 */
export async function authenticate(c: Context, next: Next) {
  const authHeader = c.req.header('Authorization')

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('No token provided')
  }

  const token = authHeader.substring(7) // Убираем "Bearer "

  const payload = verifyToken(token)

  if (!payload) {
    throw new UnauthorizedError('Invalid or expired token')
  }

  // Загружаем пользователя из БД
  const user = await prisma.user.findUnique({
    where: { id: payload.userId }
  })

  if (!user) {
    throw new UnauthorizedError('User not found')
  }

  // Сохраняем пользователя в контексте
  c.set('user', {
    id: user.id,
    telegramId: user.telegramId,
    username: user.username || undefined,
    firstName: user.firstName || undefined
  })

  await next()
}

/**
 * Middleware для опциональной аутентификации
 * Не выбрасывает ошибку если токена нет
 */
export async function optionalAuth(c: Context, next: Next) {
  const authHeader = c.req.header('Authorization')

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7)
    const payload = verifyToken(token)

    if (payload) {
      const user = await prisma.user.findUnique({
        where: { id: payload.userId }
      })

      if (user) {
        c.set('user', {
          id: user.id,
          telegramId: user.telegramId,
          username: user.username || undefined,
          firstName: user.firstName || undefined
        })
      }
    }
  }

  await next()
}