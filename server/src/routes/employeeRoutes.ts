import { Router } from 'express';
import { 
    getAllEmployees, 
    updateEmployeeDepartment, 
    assignManager, 
    getEmployeeSkills, 
    addEmployeeSkill, 
    updateEmployeeSkill, 
    removeEmployeeSkill 
} from '../controllers/EmployeeController';
import { authenticateJWT, authorizeRole } from '../middlewares/authMiddleware';

const router = Router();

// All employee routes require Admin privileges
router.use(authenticateJWT, authorizeRole(['Admin']));

router.get('/', getAllEmployees);
router.put('/:id/department', updateEmployeeDepartment);
router.put('/:id/manager', assignManager);

router.get('/:id/skills', getEmployeeSkills);
router.post('/:id/skills', addEmployeeSkill);
router.put('/:id/skills/:skillId', updateEmployeeSkill);
router.delete('/:id/skills/:skillId', removeEmployeeSkill);

export default router;
