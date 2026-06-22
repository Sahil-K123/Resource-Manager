import { Router } from 'express';
import { emailController } from '../core/DependencyContainer';
import { authenticateJWT, authorizePermission } from '../middlewares/authMiddleware';

const router = Router();

router.get('/', authenticateJWT, authorizePermission('VIEW_TEAM_TIMESHEETS'), emailController.getNotifications);
router.post('/simulate', authenticateJWT, authorizePermission('VIEW_TEAM_TIMESHEETS'), emailController.simulateCronChecks);
router.put('/employees/:id/restore-timesheet', authenticateJWT, authorizePermission('VIEW_TEAM_TIMESHEETS'), emailController.restoreTimesheetAccess);

export default router;
