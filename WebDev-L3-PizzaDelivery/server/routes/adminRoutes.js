import { Router } from 'express';
import {
  adjustInventoryStock,
  adminLogin,
  createInventoryItem,
  deleteInventoryItem,
  getAlertSettings,
  getDashboardStats,
  listAllOrders,
  listInventory,
  markNotificationsRead,
  triggerLowStockCheck,
  updateAlertSettings,
  updateInventoryItem,
  updateOrderStatus,
} from '../controllers/adminController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Separate public admin login endpoint (strictly rejects non-admin accounts)
router.post('/auth/login', authLimiter, adminLogin);

// Every route below requires BOTH valid JWT and role === 'admin'
router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);

router.get('/orders', listAllOrders);
router.patch('/orders/:id/status', updateOrderStatus);

router.get('/inventory', listInventory);
router.post('/inventory', createInventoryItem);
router.put('/inventory/:id', updateInventoryItem);
router.patch('/inventory/:id/stock', adjustInventoryStock);
router.delete('/inventory/:id', deleteInventoryItem);

router.get('/alerts/settings', getAlertSettings);
router.put('/alerts/settings', updateAlertSettings);
router.post('/alerts/check-now', triggerLowStockCheck);

router.patch('/notifications/read-all', markNotificationsRead);

export default router;
