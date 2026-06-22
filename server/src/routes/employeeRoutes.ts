import { Router } from 'express';
import { employeeController } from '../core/DependencyContainer';
import { authenticateJWT, authorizePermission, authorizeRole } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticateJWT);

router.get('/', authorizeRole(['Admin', 'Manager']), employeeController.getAllEmployees);
router.get('/user/:userId', employeeController.getEmployeeByUserId);
router.get('/manager/:managerId', authorizePermission('VIEW_TEAM_RESOURCES'), employeeController.getTeamByManagerId);
router.put('/:id/department', authorizePermission('MANAGE_USERS'), employeeController.updateDepartment);
router.put('/:id/manager', authorizePermission('MANAGE_USERS'), employeeController.assignManager);

router.get('/:id/skills', employeeController.getEmployeeSkills);
router.post('/:id/skills', employeeController.addSkillToEmployee);
router.put('/:id/skills/:skillId', employeeController.updateEmployeeSkillProficiency);
router.delete('/:id/skills/:skillId', employeeController.removeSkillFromEmployee);
router.get('/:id/activity-tags', employeeController.getRecentActivityTags);

export default router;
