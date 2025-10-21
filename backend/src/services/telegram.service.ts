import TelegramBot from 'node-telegram-bot-api';

class TelegramService {
  private bot: TelegramBot | null = null;

  initialize() {
    const token = process.env.TELEGRAM_BOT_TOKEN;

    if (!token) {
      console.warn('⚠️  TELEGRAM_BOT_TOKEN not found. Bot disabled.');
      return;
    }

    this.bot = new TelegramBot(token, { polling: true });

    this.setupCommands();
    console.log('✅ Telegram bot initialized');
  }

  private setupCommands() {
    if (!this.bot) return;

    // /start команда
    this.bot.onText(/\/start/, (msg) => {
      const chatId = msg.chat.id;
      const webAppUrl = `https://t.me/${process.env.BOT_USERNAME}/wishlist`;

      this.bot?.sendMessage(
        chatId,
        `👋 Привет! Я бот для создания вишлистов.\n\n` +
          `🎁 Создавай списки подарков и делись ими с друзьями!\n` +
          `🎅 Организуй Тайного Санту!\n\n` +
          `Нажми кнопку ниже, чтобы открыть приложение:`,
        {
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: '🚀 Открыть приложение',
                  web_app: { url: webAppUrl },
                },
              ],
            ],
          },
        }
      );
    });

    // /help команда
    this.bot.onText(/\/help/, (msg) => {
      const chatId = msg.chat.id;

      this.bot?.sendMessage(
        chatId,
        `📖 *Как пользоваться:*\n\n` +
          `🎁 *Вишлисты:*\n` +
          `1️⃣ Создай свой вишлист\n` +
          `2️⃣ Добавь желания (подарки)\n` +
          `3️⃣ Поделись ссылкой с друзьями\n` +
          `4️⃣ Друзья могут забронировать подарки\n\n` +
          `🎅 *Тайный Санта:*\n` +
          `1️⃣ Создай событие Secret Santa\n` +
          `2️⃣ Пригласи участников\n` +
          `3️⃣ Проведи жеребьевку\n` +
          `4️⃣ Каждый узнает кому дарить!\n\n` +
          `💡 Ты не увидишь, кто что забронировал - сюрприз останется!`,
        { parse_mode: 'Markdown' }
      );
    });

    // Обработка ошибок
    this.bot.on('polling_error', (error) => {
      console.error('Telegram polling error:', error);
    });
  }

  getBot() {
    return this.bot;
  }

  // Отправка уведомления пользователю
  async sendNotification(telegramId: number, message: string, options?: any) {
    if (!this.bot) return;

    try {
      await this.bot.sendMessage(telegramId, message, options);
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }

  // Уведомление о жеребьевке Secret Santa
  async notifySecretSantaDrawn(
    telegramId: number,
    eventTitle: string,
    recipientName: string
  ) {
    const message =
      `🎅 *Жеребьевка проведена!*\n\n` +
      `Событие: *${eventTitle}*\n\n` +
      `🎁 Вы дарите подарок пользователю:\n` +
      `*${recipientName}*\n\n` +
      `Откройте приложение чтобы увидеть детали!`;

    await this.sendNotification(telegramId, message, {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: '🎁 Открыть приложение',
              web_app: {
                url: `https://t.me/${process.env.BOT_USERNAME}/wishlist`,
              },
            },
          ],
        ],
      },
    });
  }

  // Напоминание о событии
  async notifyEventReminder(
    telegramId: number,
    eventTitle: string,
    daysLeft: number
  ) {
    const message =
      `⏰ *Напоминание о Secret Santa*\n\n` +
      `Событие: *${eventTitle}*\n` +
      `Осталось дней: *${daysLeft}*\n\n` +
      `Не забудьте купить подарок! 🎁`;

    await this.sendNotification(telegramId, message, {
      parse_mode: 'Markdown',
    });
  }

  private setupPaymentHandlers() {
    if (!this.bot) return;

    // Обработка pre_checkout запроса
    this.bot.on('pre_checkout_query', async (query) => {
      try {
        // Всегда подтверждаем платеж (можно добавить валидацию)
        await this.bot!.answerPreCheckoutQuery(query.id, true);
      } catch (error) {
        console.error('Pre-checkout error:', error);
        await this.bot!.answerPreCheckoutQuery(query.id, false, {
          error_message: 'Payment processing error',
        });
      }
    });

    // Обработка успешного платежа
    this.bot.on('successful_payment', async (msg) => {
      try {
        const payment = msg.successful_payment;
        const chatId = msg.chat.id;

        console.log('Payment received:', {
          userId: msg.from?.id,
          amount: payment?.total_amount,
          currency: payment?.currency,
          payload: payment?.invoice_payload,
        });

        // Отправляем благодарность
        await this.bot!.sendMessage(
          chatId,
          `✨ Спасибо за поддержку!\n\n` +
            `Ваш донат ${payment?.total_amount} ⭐ очень важен для развития проекта! 🙏\n\n` +
            `С уважением,\nКоманда WishClaimr ❤️`,
          {
            parse_mode: 'Markdown',
          }
        );

        // TODO: Сохранить информацию о платеже в БД
        // TODO: Отправить уведомление автору
      } catch (error) {
        console.error('Payment success handler error:', error);
      }
    });
  }

  // Создание инвойса для донатов
  async createDonationInvoice(
    chatId: number,
    amount: number,
    description: string
  ): Promise<string> {
    if (!this.bot) throw new Error('Bot not initialized');

    try {
      const invoice = await this.bot.sendInvoice(
        chatId,
        'Поддержать автора ⭐',
        description,
        `donation_${amount}_${Date.now()}`, // payload
        '', // provider_token (пустой для Stars)
        'XTR', // currency - Telegram Stars
        [
          {
            label: `${amount} ⭐`,
            amount: amount,
          },
        ],
        {
          need_name: false,
          need_phone_number: false,
          need_email: false,
          need_shipping_address: false,
          is_flexible: false,
        }
      );

      return invoice.message_id.toString();
    } catch (error) {
      console.error('Create invoice error:', error);
      throw error;
    }
  }

  // Пример для Stars (XTR)
  async createDonationInvoiceLink(
    amount: number,
    description: string
  ): Promise<string> {
    if (!this.bot) throw new Error('Bot not initialized');

    try {
      const link = await this.bot.createInvoiceLink(
        'Поддержать автора ⭐', // title
        description, // description
        `donation_${amount}_${Date.now()}`, // payload
        '', // provider_token — пусто для Stars
        'XTR', // currency
        [
          {
            label: `${amount} ⭐`,
            amount: amount,
          },
        ],
        {
          need_name: false,
          need_phone_number: false,
          need_email: false,
          need_shipping_address: false,
          is_flexible: false,
        }
      );

      return link;
    } catch (error) {
      console.error('Create invoice link error:', error);
      throw error;
    }
  }
}

export const telegramService = new TelegramService();
