import { Router } from 'express';
import { createOrder, getMyOrders, getAllOrders, updateOrderStatus, deleteOrder } from '../controllers/orders';
import { authenticate, isAdmin } from '../middleware/auth';

const router = Router();

router.post('/', authenticate, createOrder);
router.get('/my', authenticate, getMyOrders);
router.get('/all', authenticate, isAdmin, getAllOrders);
router.put('/:id/status', authenticate, isAdmin, updateOrderStatus);
router.delete('/:id', authenticate, isAdmin, deleteOrder);

export default router;
