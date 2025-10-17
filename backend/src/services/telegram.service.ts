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
  } // Отправка уведомления пользователю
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
}

export const telegramService = new TelegramService();
