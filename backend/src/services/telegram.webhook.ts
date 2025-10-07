import { Hono } from 'hono'
import TelegramBot from 'node-telegram-bot-api'

export function createTelegramWebhook(bot: TelegramBot) {
  const app = new Hono()

  app.post('/webhook/telegram', async (c) => {
    const update = await c.req.json()
    bot.processUpdate(update)
    return c.json({ ok: true })
  })

  return app
}

// Установка webhook (вызывать при деплое):
export async function setWebhook(bot: TelegramBot, url: string) {
  await bot.setWebHook(`${url}/webhook/telegram`)
  console.log(`✅ Webhook set to: ${url}/webhook/telegram`)
}