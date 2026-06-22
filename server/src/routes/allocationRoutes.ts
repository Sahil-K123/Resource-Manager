import { Router } from 'express';
import { allocationController } from '../core/DependencyContainer';
import { authenticateJWT, authorizePermission } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticateJWT);

router.get('/', authorizePermission('VIEW_ALL_ALLOCATIONS'), allocationController.getAllAllocations);
router.get('/profile/:profileId', authorizePermission('VIEW_OWN_ALLOCATIONS'), allocationController.getAllocationsByProfile);
router.get('/project/:projectId', authorizePermission('VIEW_ALL_ALLOCATIONS'), allocationController.getAllocationsByProject);
router.post('/', authorizePermission('ALLOCATE_RESOURCE'), allocationController.createAllocation);
router.put('/:id/end', authorizePermission('ALLOCATE_RESOURCE'), allocationController.endAllocation);
router.delete('/:id', authorizePermission('ALLOCATE_RESOURCE'), allocationController.deleteAllocation);

export default router;
