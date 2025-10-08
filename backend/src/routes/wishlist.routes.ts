import { Hono } from 'hono'
import { WishlistController } from '../controllers/wishlist.controller'
import { WishlistItemController } from '../controllers/wishlist-item.controller'
import { authenticate, optionalAuth } from '../middleware/auth.middleware'

const wishlistController = new WishlistController()
const itemController = new WishlistItemController()

export const wishlistRoutes = new Hono()

// Защищенные роуты (требуют авторизацию)
wishlistRoutes.get('/my', authenticate, (c) => wishlistController.getMyWishlists(c))
wishlistRoutes.post('/', authenticate, (c) => wishlistController.createWishlist(c))
wishlistRoutes.put('/:id', authenticate, (c) => wishlistController.updateWishlist(c))
wishlistRoutes.delete('/:id', authenticate, (c) => wishlistController.deleteWishlist(c))

// Wishlist items routes (защищенные)
wishlistRoutes.post('/:wishlistId/items', authenticate, (c) => itemController.createItem(c))
wishlistRoutes.put('/items/:id', authenticate, (c) => itemController.updateItem(c))
wishlistRoutes.delete('/items/:id', authenticate, (c) => itemController.deleteItem(c))

// Reservation routes (защищенные)
wishlistRoutes.post('/items/:id/reserve', authenticate, (c) => itemController.reserveItem(c))
wishlistRoutes.delete('/items/:id/reserve', authenticate, (c) => itemController.unreserveItem(c))

// Публичные роуты (с опциональной авторизацией)
wishlistRoutes.get('/:slug', optionalAuth, (c) => wishlistController.getWishlistBySlug(c))