import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { telegramService } from './services/telegram.service'
import { authRoutes } from './routes/auth.routes'
import { wishlistRoutes } from './routes/wishlist.routes'
import { parserRoutes } from './routes/parser.routes'
import { reservationRoutes } from './routes/reservation.routes'
import { historyRoutes } from './routes/history.routes'
import { secretSantaRoutes } from './routes/secret-santa.routes'
import { donationRoutes } from './routes/donation.routes'
import { errorHandler } from './middleware/error.middleware'

const app = new Hono()

// Middleware
app.use('*', logger())
app.use('*', cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}))

// Health check
app.get('/health', (c) => {
  return c.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    bot: telegramService.getBot() ? 'active' : 'inactive'
  })
})

// Routes
app.get('/', (c) => {
  return c.json({ 
    message: 'Telegram Wishlist API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      wishlists: '/api/wishlists'
    }
  })
})

// API routes
app.route('/api/auth', authRoutes)
app.route('/api/wishlists', wishlistRoutes)
app.route('/api/parser', parserRoutes)
app.route('/api/reservations', reservationRoutes)
app.route('/api/history', historyRoutes)
app.route('/api/secret-santa', secretSantaRoutes)
app.route('/api/donations', donationRoutes)

// Error handling
app.onError(errorHandler)

const port = process.env.PORT || 3000

console.log(`🚀 Server running on http://localhost:${port}`)
console.log(`📱 Telegram bot: ${telegramService.getBot() ? 'active' : 'inactive'}`)

// Инициализируем Telegram бота
telegramService.initialize()

export default {
  port,
  fetch: app.fetch,
}