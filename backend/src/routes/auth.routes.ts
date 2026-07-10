import { Router } from 'express';
import { login, register, refresh, logout, getMe, updateProfile } from '../controllers/auth.controller';
import { authenticateJWT } from '../middlewares/auth';

const router = Router();

router.post('/login', login);
router.post('/register', register);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', authenticateJWT, getMe);
router.put('/profile', authenticateJWT, updateProfile);

export default router;
