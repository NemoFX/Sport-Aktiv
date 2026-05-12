import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settings';
import { authenticate, isAdmin } from '../middleware/auth';

const router = Router();

router.get('/', getSettings);
router.post('/', authenticate, isAdmin, updateSettings);

export default router;
