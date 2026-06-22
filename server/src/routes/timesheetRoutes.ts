import { Router } from 'express';
import { timesheetController } from '../core/DependencyContainer';
import { authenticateJWT, authorizePermission } from '../middlewares/authMiddleware';

const router = Router();

router.post('/', authenticateJWT, authorizePermission('SUBMIT_TIMESHEET'), timesheetController.submitTimesheet);
router.get('/me', authenticateJWT, authorizePermission('VIEW_OWN_TIMESHEETS'), timesheetController.getMyTimesheets);
router.get('/me/:date', authenticateJWT, authorizePermission('VIEW_OWN_TIMESHEETS'), timesheetController.getMyTimesheetDetails);

router.get('/team/:date', authenticateJWT, authorizePermission('VIEW_TEAM_TIMESHEETS'), timesheetController.getTeamTimesheets);

export default router;
