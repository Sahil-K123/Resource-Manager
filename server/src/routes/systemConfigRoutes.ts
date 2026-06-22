import { Router } from 'express';
import { systemConfigController } from '../core/DependencyContainer';
import { authenticateJWT, authorizePermission } from '../middlewares/authMiddleware';

const router = Router();

router.get('/', authenticateJWT, authorizePermission('MANAGE_SYSTEM'), systemConfigController.getSystemConfig);
router.put('/', authenticateJWT, authorizePermission('MANAGE_SYSTEM'), systemConfigController.updateSystemConfig);

export default router;
