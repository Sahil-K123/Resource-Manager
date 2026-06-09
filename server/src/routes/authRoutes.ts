import { Router } from 'express';
import { login, changePassword } from '../controllers/AuthController';
import { authenticateJWT } from '../middlewares/authMiddleware';

const router = Router();

router.post('/login', login);
router.post('/change-password', authenticateJWT, changePassword);

export default router;
