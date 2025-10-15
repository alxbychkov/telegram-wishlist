import { Context } from 'hono';
import { prisma } from '../utils/prisma';
import {
  CreateWishlistSchema,
  UpdateWishlistSchema,
  type AuthUser,
} from '../types';
import { generateSlug } from '../utils/slug';
import {
  NotFoundError,
  ForbiddenError,
  BadRequestError,
} from '../utils/errors';

export class WishlistController {
  // Получить все вишлисты текущего пользователя
  async getMyWishlists(c: Context) {
    const user = c.get('user') as AuthUser;

    const wishlists = await prisma.wishlist.findMany({
      where: { userId: user.id },
      include: {
        _count: {
          select: { items: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return c.json({ wishlists });
  }

  // Создать новый вишлист
  async createWishlist(c: Context) {
    const user = c.get('user') as AuthUser;
    const body = await c.req.json();

    const validated = CreateWishlistSchema.parse(body);

    // Генерируем уникальный slug
    let slug = generateSlug();
    let attempts = 0;

    while (attempts < 10) {
      const existing = await prisma.wishlist.findUnique({ where: { slug } });
      if (!existing) break;
      slug = generateSlug();
      attempts++;
    }

    if (attempts >= 10) {
      throw new BadRequestError('Failed to generate unique slug');
    }

    const wishlist = await prisma.wishlist.create({
      data: {
        ...validated,
        slug,
        userId: user.id,
      },
      include: {
        _count: {
          select: { items: true },
        },
      },
    });

    return c.json({ wishlist }, 201);
  }

  // Получить вишлист по slug (публичный доступ)
  async getWishlistBySlug(c: Context) {
    const { slug } = c.req.param();
    const user = c.get('user') as AuthUser | undefined;

    const wishlist = await prisma.wishlist.findUnique({
      where: { slug },
      include: {
        items: {
          include: {
            reservation: {
              select: {
                id: true,
                userId: true,
              },
            },
          },
          orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
        },
        user: {
          select: {
            firstName: true,
            username: true,
          },
        },
      },
    });

    if (!wishlist) {
      throw new NotFoundError('Wishlist not found');
    }

    // Проверяем права доступа
    const isOwner = user?.id === wishlist.userId;

    if (!wishlist.isPublic && !isOwner) {
      throw new ForbiddenError('This wishlist is private');
    }

    // Сохраняем просмотр (только если не владелец)
    if (user && !isOwner) {
      await prisma.wishlistView.upsert({
        where: {
          userId_wishlistId: {
            userId: user.id,
            wishlistId: wishlist.id,
          },
        },
        create: {
          userId: user.id,
          wishlistId: wishlist.id,
        },
        update: {
          updatedAt: new Date(),
        },
      });
    }

    // Скрываем информацию о бронировании от владельца
    const items = wishlist.items.map((item) => {
      const isReservedByMe = user && item.reservation?.userId === user.id;

      return {
        ...item,
        isReserved: !!item.reservation,
        isReservedByMe,
        reservation: undefined, // Убираем детали бронирования
      };
    });

    return c.json({
      wishlist: {
        ...wishlist,
        items,
        isOwner,
      },
    });
  }

  // Обновить вишлист
  async updateWishlist(c: Context) {
    const user = c.get('user') as AuthUser;
    const { id } = c.req.param();
    const body = await c.req.json();

    const validated = UpdateWishlistSchema.parse(body);

    // Проверяем владельца
    const wishlist = await prisma.wishlist.findUnique({
      where: { id },
    });

    if (!wishlist) {
      throw new NotFoundError('Wishlist not found');
    }

    if (wishlist.userId !== user.id) {
      throw new ForbiddenError('You can only update your own wishlists');
    }

    const updated = await prisma.wishlist.update({
      where: { id },
      data: validated,
      include: {
        _count: {
          select: { items: true },
        },
      },
    });

    return c.json({ wishlist: updated });
  }

  // Удалить вишлист
  async deleteWishlist(c: Context) {
    const user = c.get('user') as AuthUser;
    const { id } = c.req.param();

    const wishlist = await prisma.wishlist.findUnique({
      where: { id },
    });

    if (!wishlist) {
      throw new NotFoundError('Wishlist not found');
    }

    if (wishlist.userId !== user.id) {
      throw new ForbiddenError('You can only delete your own wishlists');
    }

    await prisma.wishlist.delete({
      where: { id },
    });

    return c.json({ message: 'Wishlist deleted successfully' });
  }
}
