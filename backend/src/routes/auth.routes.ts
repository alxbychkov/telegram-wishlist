import { Hono } from 'hono'
import { AuthController } from '../controllers/auth.controller'
import { authenticate } from '../middleware/auth.middleware'

const authController = new AuthController()

export const authRoutes = new Hono()

// Публичные роуты
authRoutes.post('/login', (c) => authController.loginWithTelegram(c))

// Защищенные роуты
authRoutes.get('/me', authenticate, (c) => authController.getMe(c))