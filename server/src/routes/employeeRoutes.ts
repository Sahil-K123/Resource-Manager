import { Router } from 'express';
import { 
    getAllEmployees, 
    updateEmployeeDepartment, 
    assignManager, 
    getEmployeeSkills, 
    addEmployeeSkill, 
    updateEmployeeSkill, 
    removeEmployeeSkill,
    getEmployeeByUserId,
    getTeamByManagerId
} from '../controllers/EmployeeController';
import { authenticateJWT, authorizeRole } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticateJWT);

router.get('/', authorizeRole(['Admin', 'Manager']), getAllEmployees);
router.get('/user/:userId', getEmployeeByUserId);
router.get('/manager/:managerId', authorizeRole(['Admin', 'Manager']), getTeamByManagerId);
router.put('/:id/department', authorizeRole(['Admin', 'Manager']), updateEmployeeDepartment);
router.put('/:id/manager', assignManager);

router.get('/:id/skills', getEmployeeSkills);
router.post('/:id/skills', addEmployeeSkill);
router.put('/:id/skills/:skillId', updateEmployeeSkill);
router.delete('/:id/skills/:skillId', removeEmployeeSkill);

export default router;
