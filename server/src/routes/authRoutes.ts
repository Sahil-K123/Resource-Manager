import { Router } from 'express';
import { authController } from '../core/DependencyContainer';
import { authenticateJWT } from '../middlewares/authMiddleware';

const router = Router();

router.post('/authController.login', authController.login);
router.post('/change-password', authenticateJWT, authController.changePassword);

export default router;
