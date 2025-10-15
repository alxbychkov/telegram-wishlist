import { Hono } from 'hono'
import { ReservationController } from '../controllers/reservation.controller'
import { authenticate } from '../middleware/auth.middleware'

const reservationController = new ReservationController()

export const reservationRoutes = new Hono()

reservationRoutes.get('/my', authenticate, (c) => reservationController.getMyReservations(c))