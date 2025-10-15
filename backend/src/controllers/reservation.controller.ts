import { Context } from 'hono'
import { prisma } from '../utils/prisma'
import type { AuthUser } from '../types'

export class ReservationController {
  async getMyReservations(c: Context) {
    const user = c.get('user') as AuthUser

    const reservations = await prisma.reservation.findMany({
      where: { userId: user.id },
      include: {
        item: {
          include: {
            wishlist: {
              select: {
                id: true,
                slug: true,
                title: true,
                user: {
                  select: {
                    firstName: true,
                    username: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return c.json({ reservations })
  }
}