import { Router } from 'express';
import { aiController } from '../core/DependencyContainer';
import { authenticateJWT, authorizePermission } from '../middlewares/authMiddleware';

const router = Router();

router.post('/skill-match', authenticateJWT, authorizePermission('USE_AI_ASSISTANT'), aiController.matchSkills);
router.get('/risk-summary/:projectId', authenticateJWT, authorizePermission('USE_AI_ASSISTANT'), aiController.getRiskSummary);
router.post('/team-builder', authenticateJWT, authorizePermission('USE_AI_ASSISTANT'), aiController.teamBuilder);

export default router;
