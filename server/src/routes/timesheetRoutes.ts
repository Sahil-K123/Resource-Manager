import { Router } from 'express';
import { submitTimesheet, getMyTimesheets, getMyTimesheetDetails } from '../controllers/TimesheetController';
import { authenticateJWT, authorizeRole } from '../middlewares/authMiddleware';

const router = Router();

// Employee endpoints
router.post('/', authenticateJWT, authorizeRole(['Employee', 'Manager']), submitTimesheet);
router.get('/me', authenticateJWT, authorizeRole(['Employee', 'Manager']), getMyTimesheets);
router.get('/me/:date', authenticateJWT, authorizeRole(['Employee', 'Manager']), getMyTimesheetDetails);

export default router;
