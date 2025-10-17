import { Context } from 'hono';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { secretSantaService } from '../services/secret-santa.service';
import type { AuthUser } from '../types';
import {
  BadRequestError,
  NotFoundError,
  ForbiddenError,
} from '../utils/errors';

const CreateEventSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  eventDate: z.iso.datetime(),
  priceLimit: z.number().positive().optional(),
  allowWishlist: z.boolean().default(true),
  allowExclusions: z.boolean().default(true),
});

const UpdateParticipantSchema = z.object({
  excludedUserIds: z.array(z.string()).optional(),
  wishlistId: z.string().optional(),
});

export class SecretSantaController {
  // Получить все события пользователя
  async getMyEvents(c: Context) {
    const user = c.get('user') as AuthUser;

    const events = await prisma.secretSantaEvent.findMany({
      where: {
        OR: [
          { creatorId: user.id },
          { participants: { some: { userId: user.id } } },
        ],
      },
      include: {
        creator: {
          select: {
            firstName: true,
            username: true,
          },
        },
        _count: {
          select: {
            participants: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return c.json({ events });
  }

  // Создать событие
  async createEvent(c: Context) {
    const user = c.get('user') as AuthUser;
    const body = await c.req.json();

    const validated = CreateEventSchema.parse(body);

    const event = await prisma.secretSantaEvent.create({
      data: {
        ...validated,
        creatorId: user.id,
        status: 'DRAFT',
        // Автоматически добавляем создателя как участника
        participants: {
          create: {
            userId: user.id,
            status: 'CONFIRMED',
          },
        },
      },
      include: {
        creator: {
          select: {
            firstName: true,
            username: true,
          },
        },
        _count: {
          select: {
            participants: true,
          },
        },
      },
    });

    return c.json({ event }, 201);
  }

  // Получить детали события
  async getEvent(c: Context) {
    const user = c.get('user') as AuthUser;
    const { id } = c.req.param();

    const event = await prisma.secretSantaEvent.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            firstName: true,
            username: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                username: true,
                photoUrl: true,
              },
            },
            wishlist: {
              select: {
                slug: true,
                title: true,
              },
            },
          },
        },
        pairs: {
          where: {
            OR: [
              { giver: { userId: user.id } },
              { receiver: { userId: user.id } },
            ],
          },
          include: {
            receiver: {
              include: {
                user: {
                  select: {
                    firstName: true,
                    username: true,
                  },
                },
                wishlist: {
                  select: {
                    slug: true,
                    title: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!event) {
      throw new NotFoundError('Event not found');
    }

    // Проверяем доступ
    const isParticipant = event.participants.some((p) => p.userId === user.id);
    if (!isParticipant) {
      throw new ForbiddenError('You are not a participant');
    }

    const isCreator = event.creatorId === user.id;

    return c.json({
      event,
      isCreator,
      myPair: event.pairs[0] || null,
    });
  }

  // Присоединиться к событию (по ссылке)
  async joinEvent(c: Context) {
    const user = c.get('user') as AuthUser;
    const { id } = c.req.param();

    const event = await prisma.secretSantaEvent.findUnique({
      where: { id },
      include: {
        participants: true,
      },
    });

    if (!event) {
      throw new NotFoundError('Event not found');
    }

    if (event.status !== 'DRAFT' && event.status !== 'OPEN') {
      throw new BadRequestError('Event is not accepting new participants');
    }

    // Проверяем что еще не участвует
    const alreadyJoined = event.participants.some((p) => p.userId === user.id);
    if (alreadyJoined) {
      throw new BadRequestError('Already a participant');
    }

    await prisma.secretSantaParticipant.create({
      data: {
        eventId: event.id,
        userId: user.id,
        status: 'CONFIRMED',
      },
    });

    return c.json({ message: 'Joined successfully' });
  }

  // Обновить свои данные участника
  async updateParticipant(c: Context) {
    const user = c.get('user') as AuthUser;
    const { id } = c.req.param();
    const body = await c.req.json();

    const validated = UpdateParticipantSchema.parse(body);

    const participant = await prisma.secretSantaParticipant.findFirst({
      where: {
        eventId: id,
        userId: user.id,
      },
      include: {
        event: true,
      },
    });

    if (!participant) {
      throw new NotFoundError('Participant not found');
    }

    if (
      participant.event.status === 'ACTIVE' ||
      participant.event.status === 'REVEALED'
    ) {
      throw new BadRequestError('Cannot update after drawing');
    }

    await prisma.secretSantaParticipant.update({
      where: { id: participant.id },
      data: validated,
    });

    return c.json({ message: 'Updated successfully' });
  }

  async drawEvent(c: Context) {
    const user = c.get('user') as AuthUser;
    const { id } = c.req.param();

    const event = await prisma.secretSantaEvent.findUnique({
      where: { id },
      include: {
        participants: {
          where: { status: 'CONFIRMED' },
          include: {
            user: true,
          },
        },
      },
    });

    if (!event) {
      throw new NotFoundError('Event not found');
    }

    if (event.creatorId !== user.id) {
      throw new ForbiddenError('Only creator can draw');
    }

    if (event.status !== 'DRAFT' && event.status !== 'OPEN') {
      throw new BadRequestError('Event already drawn');
    }

    if (event.participants.length < 3) {
      throw new BadRequestError('Minimum 3 participants required');
    }

    const constraints = {
      excludedPairs: new Map<string, Set<string>>(),
    };

    if (event.allowExclusions) {
      for (const participant of event.participants) {
        constraints.excludedPairs.set(
          participant.userId,
          new Set(participant.excludedUserIds)
        );
      }
    }

    const participantIds = event.participants.map((p) => p.userId);
    const pairs = secretSantaService.drawPairs(participantIds, constraints);

    if (!pairs) {
      throw new BadRequestError('Unable to draw pairs with current exclusions');
    }

    const pairData = Array.from(pairs.entries()).map(
      ([giverId, receiverId]) => {
        const giverParticipant = event.participants.find(
          (p) => p.userId === giverId
        )!;
        const receiverParticipant = event.participants.find(
          (p) => p.userId === receiverId
        )!;

        return {
          eventId: event.id,
          giverId: giverParticipant.id,
          receiverId: receiverParticipant.id,
        };
      }
    );

    await prisma.$transaction([
      prisma.secretSantaPair.createMany({
        data: pairData,
      }),
      prisma.secretSantaEvent.update({
        where: { id: event.id },
        data: { status: 'ACTIVE' },
      }),
    ]);

    // Отправляем уведомления участникам
    if (event.notificationsEnabled) {
      const { telegramService } = await import('../services/telegram.service');

      for (const [giverId, receiverId] of pairs.entries()) {
        const giver = event.participants.find((p) => p.userId === giverId);
        const receiver = event.participants.find(
          (p) => p.userId === receiverId
        );

        if (giver && receiver) {
          const recipientName =
            receiver.user.firstName || receiver.user.username || 'Аноним';

          // Отправляем уведомление асинхронно (не блокируем ответ)
          telegramService
            .notifySecretSantaDrawn(
              Number(giver.user.telegramId),
              event.title,
              recipientName
            )
            .catch((err) => console.error('Notification error:', err));
        }
      }
    }

    return c.json({ message: 'Drawing completed successfully' });
  }

  // Отметить что купил подарок
  async markAsBought(c: Context) {
    const user = c.get('user') as AuthUser;
    const { id } = c.req.param();

    const participant = await prisma.secretSantaParticipant.findFirst({
      where: {
        eventId: id,
        userId: user.id,
      },
    });

    if (!participant) {
      throw new NotFoundError('Participant not found');
    }

    await prisma.secretSantaParticipant.update({
      where: { id: participant.id },
      data: {
        hasBought: true,
        boughtAt: new Date(),
      },
    });

    return c.json({ message: 'Marked as bought' });
  }
}
