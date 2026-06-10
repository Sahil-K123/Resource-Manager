import { Router } from 'express';
import { createUser, getAllUsers, deactivateUser } from '../controllers/UserController';
import { authenticateJWT, authorizeRole } from '../middlewares/authMiddleware';

const router = Router();

// All user routes require Admin privileges
router.use(authenticateJWT, authorizeRole(['Admin']));

router.post('/', createUser);
router.get('/', getAllUsers);
router.put('/:id/deactivate', deactivateUser);

export default router;
