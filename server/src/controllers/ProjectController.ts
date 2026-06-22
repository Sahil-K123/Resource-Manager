import { Request, Response } from 'express';
import { IProjectService } from "../interfaces/IProjectService";

export class ProjectController {
    constructor(private readonly projectService: IProjectService) {
    }

    getAllProjects = async (req: Request, res: Response) => {
            try {
                const managerId = req.query.managerId ? parseInt(req.query.managerId as string) : undefined;
                let projects = await this.projectService.getAllProjects();
                if (managerId && !isNaN(managerId)) {
                    projects = projects.filter(p => p.manager_id === managerId);
                }
                res.json(projects);
            } catch (error: any) {
                console.error('Get All Projects Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    getProjectById = async (req: Request, res: Response) => {
            try {
                const id = parseInt(req.params.id as string);
                if (isNaN(id)) return res.status(400).json({ message: 'Invalid project ID' });

                const project = await this.projectService.getProjectById(id);
                if (!project) return res.status(404).json({ message: 'Project not found' });
                res.json(project);
            } catch (error: any) {
                console.error('Get Project By ID Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    createProject = async (req: Request, res: Response) => {
            try {
                const { name, status } = req.body;
                if (!name) return res.status(400).json({ message: 'Project name is required' });
                
                const validStatuses = ['PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED'];
                if (status && !validStatuses.includes(status)) {
                    return res.status(400).json({ message: 'Invalid project status' });
                }
                const id = await this.projectService.createProject(req.body);
                res.status(201).json({ message: 'Project created successfully', id });
            } catch (error: any) {
                if (error.message.includes('cannot be after end date')) {
                    res.status(400).json({ message: error.message });
                } else if (error.message.includes('FOREIGN KEY constraint')) {
                    res.status(400).json({ message: 'Invalid Manager ID: Manager does not exist.' });
                } else {
                    console.error('Create Project Error:', error);
                    res.status(500).json({ message: 'Internal server error' });
                }
            }
        };
    updateProject = async (req: Request, res: Response) => {
            try {
                const id = parseInt(req.params.id as string);
                if (isNaN(id)) return res.status(400).json({ message: 'Invalid project ID' });

                const { status } = req.body;
                const validStatuses = ['PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED'];
                if (status && !validStatuses.includes(status)) {
                    return res.status(400).json({ message: 'Invalid project status' });
                }

                await this.projectService.updateProject(id, req.body);
                res.json({ message: 'Project updated successfully' });
            } catch (error: any) {
                if (error.message.includes('not found')) {
                    res.status(404).json({ message: error.message });
                } else if (error.message.includes('Start date')) {
                    res.status(400).json({ message: error.message });
                } else if (error.message.includes('FOREIGN KEY constraint')) {
                    res.status(400).json({ message: 'Invalid Manager ID: Manager does not exist.' });
                } else {
                    console.error('Update Project Error:', error);
                    res.status(500).json({ message: 'Internal server error' });
                }
            }
        };
    getMilestones = async (req: Request, res: Response) => {
            try {
                const id = parseInt(req.params.id as string);
                if (isNaN(id)) return res.status(400).json({ message: 'Invalid project ID' });

                const milestones = await this.projectService.getMilestones(id);
                res.json(milestones);
            } catch (error: any) {
                console.error('Get Milestones Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
    addMilestone = async (req: Request, res: Response) => {
            try {
                const id = parseInt(req.params.id as string);
                if (isNaN(id)) return res.status(400).json({ message: 'Invalid project ID' });

                const milestoneData = { ...req.body, project_id: id };
                await this.projectService.addMilestone(milestoneData);
                res.status(201).json({ message: 'Milestone added successfully' });
            } catch (error: any) {
                if (error.message.includes('exceed the project total') || error.message.includes('must be between')) {
                    res.status(400).json({ message: error.message });
                } else if (error.message.includes('not found')) {
                    res.status(404).json({ message: error.message });
                } else {
                    console.error('Add Milestone Error:', error);
                    res.status(500).json({ message: 'Internal server error' });
                }
            }
        };
    updateMilestone = async (req: Request, res: Response) => {
            try {
                const projectId = parseInt(req.params.id as string);
                const milestoneId = parseInt(req.params.milestoneId as string);
                if (isNaN(projectId) || isNaN(milestoneId)) return res.status(400).json({ message: 'Invalid ID' });

                await this.projectService.updateMilestone(projectId, milestoneId, req.body);
                res.json({ message: 'Milestone updated successfully' });
            } catch (error: any) {
                if (error.message.includes('exceed the project total') || error.message.includes('must be between')) {
                    res.status(400).json({ message: error.message });
                } else {
                    console.error('Update Milestone Error:', error);
                    res.status(500).json({ message: 'Internal server error' });
                }
            }
        };
    removeMilestone = async (req: Request, res: Response) => {
            try {
                const milestoneId = parseInt(req.params.milestoneId as string);
                if (isNaN(milestoneId)) return res.status(400).json({ message: 'Invalid ID' });

                await this.projectService.removeMilestone(milestoneId);
                res.json({ message: 'Milestone removed successfully' });
            } catch (error: any) {
                console.error('Remove Milestone Error:', error);
                res.status(500).json({ message: 'Internal server error' });
            }
        };
}
