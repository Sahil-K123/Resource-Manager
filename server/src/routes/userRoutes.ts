import { Router } from 'express';
import { userController } from '../core/DependencyContainer';
import { authenticateJWT, authorizePermission } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticateJWT, authorizePermission('MANAGE_USERS'));

router.post('/', userController.createUser);
router.get('/', userController.getAllUsers);
router.put('/:id/deactivate', userController.deactivateUser);
router.put('/:id/reactivate', userController.reactivateUser);
router.put('/:identifier/reset-password', userController.resetPassword);

export default router;
