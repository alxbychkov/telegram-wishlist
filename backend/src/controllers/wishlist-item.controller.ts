import { Context } from 'hono'
import { prisma } from '../utils/prisma'
import { 
  CreateWishlistItemSchema, 
  UpdateWishlistItemSchema,
  type AuthUser 
} from '../types'
import { NotFoundError, ForbiddenError } from '../utils/errors'

export class WishlistItemController {
  // Добавить item в вишлист
  async createItem(c: Context) {
    const user = c.get('user') as AuthUser
    const { wishlistId } = c.req.param()
    const body = await c.req.json()

    const validated = CreateWishlistItemSchema.parse(body)

    // Проверяем владельца вишлиста
    const wishlist = await prisma.wishlist.findUnique({
      where: { id: wishlistId }
    })

    if (!wishlist) {
      throw new NotFoundError('Wishlist not found')
    }

    if (wishlist.userId !== user.id) {
      throw new ForbiddenError('You can only add items to your own wishlists')
    }

    const item = await prisma.wishlistItem.create({
      data: {
        ...validated,
        wishlistId
      }
    })

    return c.json({ item }, 201)
  }

  // Обновить item
  async updateItem(c: Context) {
    const user = c.get('user') as AuthUser
    const { id } = c.req.param()
    const body = await c.req.json()

    const validated = UpdateWishlistItemSchema.parse(body)

    // Проверяем владельца
    const item = await prisma.wishlistItem.findUnique({
      where: { id },
      include: { wishlist: true }
    })

    if (!item) {
      throw new NotFoundError('Item not found')
    }

    if (item.wishlist.userId !== user.id) {
      throw new ForbiddenError('You can only update items in your own wishlists')
    }

    const updated = await prisma.wishlistItem.update({
      where: { id },
      data: validated
    })

    return c.json({ item: updated })
  }

  // Удалить item
  async deleteItem(c: Context) {
    const user = c.get('user') as AuthUser
    const { id } = c.req.param()

    const item = await prisma.wishlistItem.findUnique({
      where: { id },
      include: { wishlist: true }
    })

    if (!item) {
      throw new NotFoundError('Item not found')
    }

    if (item.wishlist.userId !== user.id) {
      throw new ForbiddenError('You can only delete items from your own wishlists')
    }

    await prisma.wishlistItem.delete({
      where: { id }
    })

    return c.json({ message: 'Item deleted successfully' })
  }

  // Забронировать item
  async reserveItem(c: Context) {
    const user = c.get('user') as AuthUser
    const { id } = c.req.param()

    const item = await prisma.wishlistItem.findUnique({
      where: { id },
      include: { 
        wishlist: true,
        reservation: true 
      }
    })

    if (!item) {
      throw new NotFoundError('Item not found')
    }

    // Нельзя бронировать свои собственные подарки
    if (item.wishlist.userId === user.id) {
      throw new ForbiddenError('You cannot reserve items from your own wishlist')
    }

    // Проверяем, не забронирован ли уже
    if (item.reservation) {
      throw new ForbiddenError('This item is already reserved')
    }

    const reservation = await prisma.reservation.create({
      data: {
        itemId: id,
        userId: user.id
      }
    })

    return c.json({ reservation }, 201)
  }

  // Отменить бронирование
  async unreserveItem(c: Context) {
    const user = c.get('user') as AuthUser
    const { id } = c.req.param()

    const item = await prisma.wishlistItem.findUnique({
      where: { id },
      include: { reservation: true }
    })

    if (!item) {
      throw new NotFoundError('Item not found')
    }

    if (!item.reservation) {
      throw new NotFoundError('This item is not reserved')
    }

    // Только тот, кто забронировал, может отменить
    if (item.reservation.userId !== user.id) {
      throw new ForbiddenError('You can only unreserve items you reserved')
    }

    await prisma.reservation.delete({
      where: { id: item.reservation.id }
    })

    return c.json({ message: 'Reservation cancelled successfully' })
  }
}