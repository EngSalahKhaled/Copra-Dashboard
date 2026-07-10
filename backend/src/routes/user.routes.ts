import { Router } from 'express';
import { getUsers, createUser, updateUser, deleteUser } from '../controllers/user.controller';
import { authenticateJWT, requireRole } from '../middlewares/auth';

const router = Router();

router.get('/', authenticateJWT, requireRole(['Super Admin', 'Manager']), getUsers);
router.post('/', authenticateJWT, requireRole(['Super Admin']), createUser);
router.put('/:id', authenticateJWT, requireRole(['Super Admin']), updateUser);
router.delete('/:id', authenticateJWT, requireRole(['Super Admin']), deleteUser);

export default router;
