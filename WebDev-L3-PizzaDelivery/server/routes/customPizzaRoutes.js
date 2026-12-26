import { Router } from 'express';
import {
  createCustomPizza,
  deleteCustomPizza,
  getCustomizationOptions,
  getMyCustomPizzas,
  updateCustomPizza,
} from '../controllers/customPizzaController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/options', getCustomizationOptions);

router.get('/mine', protect, getMyCustomPizzas);
router.post('/', protect, createCustomPizza);
router.put('/:id', protect, updateCustomPizza);
router.delete('/:id', protect, deleteCustomPizza);

export default router;
