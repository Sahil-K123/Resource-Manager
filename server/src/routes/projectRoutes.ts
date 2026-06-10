import { Router } from 'express';
import { 
    getAllProjects, 
    getProjectById, 
    createProject, 
    updateProject, 
    getMilestones, 
    addMilestone, 
    updateMilestone, 
    removeMilestone 
} from '../controllers/ProjectController';
import { authenticateJWT, authorizeRole } from '../middlewares/authMiddleware';

const router = Router();

// Only Admins and Managers can manage projects
router.use(authenticateJWT);
router.use(authorizeRole(['Admin', 'Manager']));

router.get('/', getAllProjects);
router.post('/', createProject);
router.get('/:id', getProjectById);
router.put('/:id', updateProject);

router.get('/:id/milestones', getMilestones);
router.post('/:id/milestones', addMilestone);
router.put('/:id/milestones/:milestoneId', updateMilestone);
router.delete('/:id/milestones/:milestoneId', removeMilestone);

export default router;
