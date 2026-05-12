import { Router } from 'express';
import { getProducts, getProduct, createProduct, updateProduct, deleteProduct, bulkDeleteProducts, bulkUpdateProducts } from '../controllers/products';
import { authenticate, isAdmin } from '../middleware/auth';

const router = Router();

router.get('/', getProducts);
router.get('/:id', getProduct);
router.post('/', authenticate, isAdmin, createProduct);
router.post('/bulk-delete', authenticate, isAdmin, bulkDeleteProducts);
router.post('/bulk-update', authenticate, isAdmin, bulkUpdateProducts);
router.put('/:id', authenticate, isAdmin, updateProduct);
router.delete('/:id', authenticate, isAdmin, deleteProduct);

export default router;
