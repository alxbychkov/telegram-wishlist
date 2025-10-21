import { Hono } from 'hono'
import { DonationController } from '../controllers/donation.controller'
import { authenticate } from '../middleware/auth.middleware'

const controller = new DonationController()

export const donationRoutes = new Hono()

donationRoutes.use('*', authenticate)

donationRoutes.post('/', (c) => controller.createInvoiceLink(c))