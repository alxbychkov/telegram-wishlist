import { Hono } from 'hono'
import { SecretSantaController } from '../controllers/secret-santa.controller'
import { authenticate } from '../middleware/auth.middleware'

const controller = new SecretSantaController()

export const secretSantaRoutes = new Hono()

// Все роуты требуют авторизации
secretSantaRoutes.use('*', authenticate)

// События
secretSantaRoutes.get('/my', (c) => controller.getMyEvents(c))
secretSantaRoutes.post('/', (c) => controller.createEvent(c))
secretSantaRoutes.get('/:id', (c) => controller.getEvent(c))

// Участие
secretSantaRoutes.post('/:id/join', (c) => controller.joinEvent(c))
secretSantaRoutes.put('/:id/participant', (c) => controller.updateParticipant(c))

// Жеребьевка и управление
secretSantaRoutes.post('/:id/draw', (c) => controller.drawEvent(c))
secretSantaRoutes.post('/:id/bought', (c) => controller.markAsBought(c))