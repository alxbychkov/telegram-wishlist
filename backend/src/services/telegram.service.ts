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
          `🎁 Создавай списки подарков и делись ими с друзьями!\n\n` +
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
          `1️⃣ Создай свой вишлист\n` +
          `2️⃣ Добавь желания (подарки)\n` +
          `3️⃣ Поделись ссылкой с друзьями\n` +
          `4️⃣ Друзья могут забронировать подарки\n\n` +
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
}

export const telegramService = new TelegramService();
