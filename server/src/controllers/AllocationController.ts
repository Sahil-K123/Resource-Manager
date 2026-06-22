import { Request, Response } from 'express';
import { IAllocationService } from "../interfaces/IAllocationService";
import { IEmployeeService } from "../interfaces/IEmployeeService";
import { IProjectService } from "../interfaces/IProjectService";

export class AllocationController {
    constructor(private readonly allocationService: IAllocationService, private readonly employeeService: IEmployeeService, private readonly projectService: IProjectService) {
    }

    getAllAllocations = async (req: Request, res: Response) => {
            try {
                const allocations = await this.allocationService.getAllAllocations();
                res.json(allocations);
            } catch (error: any) {
                console.error('Get All Allocations Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    getAllocationsByProfile = async (req: Request, res: Response) => {
            try {
                const id = parseInt(req.params.profileId as string);
                if (isNaN(id)) return res.status(400).json({ message: 'Invalid profile ID' });

                const allocations = await this.allocationService.getAllocationsByProfile(id);
                res.json(allocations);
            } catch (error: any) {
                console.error('Get Allocations By Profile Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    getAllocationsByProject = async (req: Request, res: Response) => {
            try {
                const id = parseInt(req.params.projectId as string);
                if (isNaN(id)) return res.status(400).json({ message: 'Invalid project ID' });

                const allocations = await this.allocationService.getAllocationsByProject(id);
                res.json(allocations);
            } catch (error: any) {
                console.error('Get Allocations By Project Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    createAllocation = async (req: Request, res: Response) => {
            try {
                const user = (req as any).user;
                const { profile_id, project_id } = req.body;

                if (!profile_id || !project_id) {
                    return res.status(400).json({ message: 'Missing profile_id or project_id' });
                }

                if (user.role === 'Manager') {
                    const profile = await this.employeeService.getEmployeeById(profile_id);
                    if (!profile) return res.status(404).json({ message: 'Profile not found' });
                    if (profile.manager_id !== user.profileId) {
                        return res.status(403).json({ message: 'Managers can only allocate resources that belong to their direct team' });
                    }
                }

                const project = await this.projectService.getProjectById(project_id);
                if (!project) return res.status(404).json({ message: 'Project not found' });
                if (project.status !== 'ACTIVE' && project.status !== 'PLANNED') {
                    return res.status(400).json({ message: 'Allocations can only be made to ACTIVE or PLANNED projects' });
                }

                const id = await this.allocationService.createAllocation(req.body);
                res.status(201).json({ message: 'Allocation created successfully', id });
            } catch (error: any) {
                if (error.message.includes('capacity exceeded') || error.message.includes('cannot be after')) {
                    res.status(400).json({ message: error.message });
                } else {
                    console.error('Create Allocation Error:', error);
                    res.status(500).json({ message: 'Internal server error' });
                }
            }
        };
    deleteAllocation = async (req: Request, res: Response) => {
            try {
                const user = (req as any).user;
                const id = parseInt(req.params.id as string);
                if (isNaN(id)) return res.status(400).json({ message: 'Invalid ID' });

                if (user.role === 'Manager') {
                    const allocation = await this.allocationService.getAllocationById(id);
                    if (!allocation) return res.status(404).json({ message: 'Allocation not found' });
                    
                    const project = await this.projectService.getProjectById(allocation.project_id);
                    if (project && project.manager_id !== user.profileId) {
                        return res.status(403).json({ message: 'Only the Manager who owns the project can end allocations on that project' });
                    }
                }

                await this.allocationService.deleteAllocation(id);
                res.json({ message: 'Allocation removed successfully' });
            } catch (error: any) {
                console.error('Delete Allocation Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    endAllocation = async (req: Request, res: Response) => {
            try {
                const user = (req as any).user;
                const id = parseInt(req.params.id as string);
                if (isNaN(id)) return res.status(400).json({ message: 'Invalid ID' });

                const allocation = await this.allocationService.getAllocationById(id);
                if (!allocation) return res.status(404).json({ message: 'Allocation not found' });

                if (user.role === 'Manager') {
                    const project = await this.projectService.getProjectById(allocation.project_id);
                    if (project && project.manager_id !== user.profileId) {
                        return res.status(403).json({ message: 'Only the Manager who owns the project can end allocations on that project' });
                    }
                }

                await this.allocationService.endAllocation(id);

                await this.employeeService.syncEmployeeStatuses();

                res.json({ message: 'Allocation ended successfully' });
            } catch (error: any) {
                console.error('End Allocation Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
}
