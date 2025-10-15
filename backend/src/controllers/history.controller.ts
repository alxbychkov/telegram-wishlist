import { Context } from 'hono'
import { prisma } from '../utils/prisma'
import type { AuthUser } from '../types'

export class HistoryController {
  async getViewedWishlists(c: Context) {
    const user = c.get('user') as AuthUser
    console.log('11111111111111111111 User viewing history:', user ? user.id : 'Guest')
    const views = await prisma.wishlistView.findMany({
      where: { userId: user.id },
      include: {
        wishlist: {
          select: {
            id: true,
            slug: true,
            title: true,
            description: true,
            createdAt: true,
            user: {
              select: {
                firstName: true,
                username: true
              }
            },
            _count: {
              select: { items: true }
            }
          }
        }
      },
      orderBy: { updatedAt: 'desc' },
      take: 20 // Последние 20
    })

    return c.json({ views })
  }
}