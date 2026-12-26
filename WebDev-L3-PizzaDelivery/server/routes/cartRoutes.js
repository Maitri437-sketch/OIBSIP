import { Router } from 'express';
import {
  addCartItem,
  clearCart,
  getCart,
  mergeGuestCart,
  removeCartItem,
  updateCartCustomItem,
  updateCartItemQuantity,
} from '../controllers/cartController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getCart);
router.delete('/', clearCart);
router.post('/merge', mergeGuestCart);
router.post('/items', addCartItem);
router.patch('/items/:itemKey', updateCartItemQuantity);
router.put('/items/:itemKey/custom', updateCartCustomItem);
router.delete('/items/:itemKey', removeCartItem);

export default router;
