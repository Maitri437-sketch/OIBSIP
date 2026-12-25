import { Router } from 'express';
import { getPizzaByIdentifier, getPizzas } from '../controllers/pizzaController.js';

const router = Router();

router.get('/', getPizzas);
router.get('/:identifier', getPizzaByIdentifier);

export default router;
