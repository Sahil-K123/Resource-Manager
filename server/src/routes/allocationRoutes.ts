import { Router } from 'express';
import { 
    getAllAllocations, 
    getAllocationsByEmployee, 
    getAllocationsByProject, 
    createAllocation, 
    deleteAllocation 
} from '../controllers/AllocationController';
import { authenticateJWT, authorizeRole } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticateJWT);

// Admins and Managers can view and manage allocations
router.get('/', authorizeRole(['Admin', 'Manager']), getAllAllocations);
router.get('/employee/:employeeId', getAllocationsByEmployee); // Employees can view their own, but we can secure it tighter if needed. For now auth is enough.
router.get('/project/:projectId', authorizeRole(['Admin', 'Manager']), getAllocationsByProject);
router.post('/', authorizeRole(['Admin', 'Manager']), createAllocation);
router.delete('/:id', authorizeRole(['Admin', 'Manager']), deleteAllocation);

export default router;
