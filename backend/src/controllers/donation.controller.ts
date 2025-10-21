import { Context } from 'hono';
import { z } from 'zod';
import { telegramService } from '../services/telegram.service';
import type { AuthUser } from '../types';
import { BadRequestError } from '../utils/errors';

const CreateDonationSchema = z.object({
  amount: z.number().int().positive(),
});

export class DonationController {
  async createDonation(c: Context) {
    const user = c.get('user') as AuthUser;
    const body = await c.req.json();

    const validated = CreateDonationSchema.parse(body);

    // Проверяем допустимые суммы
    const allowedAmounts = [10, 100, 500];
    if (!allowedAmounts.includes(validated.amount)) {
      throw new BadRequestError('Invalid donation amount');
    }

    try {
      const description =
        validated.amount === 10
          ? 'Кофе для автора ☕'
          : validated.amount === 100
          ? 'Поддержка разработки 🚀'
          : 'Большое спасибо! 🎉';

      // Создаем инвойс через Telegram
      await telegramService.createDonationInvoice(
        Number(user.telegramId),
        validated.amount,
        description
      );

      return c.json({ success: true });
    } catch (error: any) {
      console.error('Create donation error:', error);
      throw new BadRequestError('Failed to create invoice');
    }
  }

  async createInvoiceLink(c: Context) {
    const user = c.get('user') as AuthUser;
    const body = await c.req.json();

    const validated = CreateDonationSchema.parse(body);

    // Проверяем допустимые суммы
    const allowedAmounts = [10, 100, 500];
    if (!allowedAmounts.includes(validated.amount)) {
      throw new BadRequestError('Invalid donation amount');
    }

    try {
      const description =
        validated.amount === 10
          ? 'Кофе для автора ☕'
          : validated.amount === 100
          ? 'Поддержка разработки 🚀'
          : 'Большое спасибо! 🎉';

      const invoice_link = await telegramService.createDonationInvoiceLink(
        validated.amount,
        description
      );

      // Возвращаем данные для создания инвойса на фронте
      return c.json({
        link: invoice_link,
        title: 'Поддержать автора ⭐',
        description,
        payload: `donation_${validated.amount}_${Date.now()}`,
        currency: 'XTR',
        prices: [
          {
            label: `${validated.amount} ⭐`,
            amount: validated.amount,
          },
        ],
      });
    } catch (error: any) {
      console.error('Create invoice error:', error);
      throw new BadRequestError('Failed to create invoice');
    }
  }
}
