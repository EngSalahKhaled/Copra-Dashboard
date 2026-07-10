import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settings.controller';
import { authenticateJWT, requireRole } from '../middlewares/auth';

const router = Router();

router.get('/', authenticateJWT, getSettings);
router.put('/', authenticateJWT, requireRole(['Super Admin']), updateSettings);

export default router;
