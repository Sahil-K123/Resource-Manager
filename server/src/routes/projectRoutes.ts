import { Router } from 'express';
import { projectController } from '../core/DependencyContainer';
import { authenticateJWT, authorizePermission } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticateJWT);

const requireManage = authorizePermission('MANAGE_PROJECTS');

router.get('/', projectController.getAllProjects);
router.post('/', requireManage, projectController.createProject);
router.get('/:id', projectController.getProjectById);
router.put('/:id', requireManage, projectController.updateProject);

router.get('/:id/milestones', projectController.getMilestones);
router.post('/:id/milestones', requireManage, projectController.addMilestone);
router.put('/:id/milestones/:milestoneId', requireManage, projectController.updateMilestone);
router.delete('/:id/milestones/:milestoneId', requireManage, projectController.removeMilestone);

export default router;
