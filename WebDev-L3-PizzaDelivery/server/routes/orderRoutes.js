import { Router } from 'express';
import {
  getMyOrders,
  getOrderById,
  reorderPreviousOrder,
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/my', getMyOrders);
router.get('/:id', getOrderById);
router.post('/:id/reorder', reorderPreviousOrder);

export default router;
