import { Context } from 'hono'
import { prisma } from '../utils/prisma'
import { validateTelegramWebAppData, extractInitData } from '../utils/telegram'
import { generateToken } from '../utils/jwt'
import { UnauthorizedError } from '../utils/errors'

export class AuthController {
  /**
   * Аутентификация через Telegram WebApp initData
   */
  async loginWithTelegram(c: Context) {
    const body = await c.req.json()
    const { initData } = body

    if (!initData) {
      throw new UnauthorizedError('initData is required')
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN
    if (!botToken) {
      throw new Error('TELEGRAM_BOT_TOKEN is not set')
    }

    // Валидируем Telegram данные
    const telegramUser = validateTelegramWebAppData(initData, botToken)
    
    if (!telegramUser) {
      throw new UnauthorizedError('Invalid Telegram data')
    }

    // Находим или создаем пользователя
    let user = await prisma.user.findUnique({
      where: { telegramId: BigInt(telegramUser.id) }
    })

    if (!user) {
      // Создаем нового пользователя
      user = await prisma.user.create({
        data: {
          telegramId: BigInt(telegramUser.id),
          username: telegramUser.username,
          firstName: telegramUser.first_name,
          lastName: telegramUser.last_name,
          photoUrl: telegramUser.photo_url
        }
      })
    } else {
      // Обновляем данные существующего пользователя
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          username: telegramUser.username,
          firstName: telegramUser.first_name,
          lastName: telegramUser.last_name,
          photoUrl: telegramUser.photo_url
        }
      })
    }

    // Генерируем JWT токен
    const token = generateToken({
      id: user.id,
      telegramId: user.telegramId,
      username: user.username || undefined,
      firstName: user.firstName || undefined
    })

    return c.json({
      token,
      user: {
        id: user.id,
        telegramId: user.telegramId.toString(),
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        photoUrl: user.photoUrl
      }
    })
  }

  /**
   * Получить текущего пользователя
   */
  async getMe(c: Context) {
    const user = c.get('user')
    
    if (!user) {
      throw new UnauthorizedError('Not authenticated')
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        telegramId: true,
        username: true,
        firstName: true,
        lastName: true,
        photoUrl: true,
        createdAt: true
      }
    })

    if (!dbUser) {
      throw new UnauthorizedError('User not found')
    }

    return c.json({
      user: {
        ...dbUser,
        telegramId: dbUser.telegramId.toString()
      }
    })
  }
}