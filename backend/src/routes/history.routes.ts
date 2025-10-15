import { Hono } from 'hono'
import { HistoryController } from '../controllers/history.controller'
import { authenticate } from '../middleware/auth.middleware'

const historyController = new HistoryController()

export const historyRoutes = new Hono()

historyRoutes.get('/viewed', authenticate, (c) => historyController.getViewedWishlists(c))