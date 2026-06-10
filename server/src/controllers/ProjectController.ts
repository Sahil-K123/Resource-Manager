import { Request, Response } from 'express';
import { ProjectService } from '../services/ProjectService';

const projectService = new ProjectService();

export const getAllProjects = async (req: Request, res: Response) => {
    try {
        const projects = await projectService.getAllProjects();
        res.json(projects);
    } catch (error: any) {
        console.error('Get All Projects Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getProjectById = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ message: 'Invalid project ID' });

        const project = await projectService.getProjectById(id);
        if (!project) return res.status(404).json({ message: 'Project not found' });
        res.json(project);
    } catch (error: any) {
        console.error('Get Project By ID Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const createProject = async (req: Request, res: Response) => {
    try {
        const id = await projectService.createProject(req.body);
        res.status(201).json({ message: 'Project created successfully', id });
    } catch (error: any) {
        if (error.message.includes('cannot be after end date')) {
            res.status(400).json({ message: error.message });
        } else {
            console.error('Create Project Error:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
};

export const updateProject = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ message: 'Invalid project ID' });

        await projectService.updateProject(id, req.body);
        res.json({ message: 'Project updated successfully' });
    } catch (error: any) {
        if (error.message.includes('not found')) {
            res.status(404).json({ message: error.message });
        } else if (error.message.includes('Start date')) {
            res.status(400).json({ message: error.message });
        } else {
            console.error('Update Project Error:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
};

export const getMilestones = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ message: 'Invalid project ID' });

        const milestones = await projectService.getMilestones(id);
        res.json(milestones);
    } catch (error: any) {
        console.error('Get Milestones Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const addMilestone = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) return res.status(400).json({ message: 'Invalid project ID' });

        const milestoneData = { ...req.body, project_id: id };
        await projectService.addMilestone(milestoneData);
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

export const updateMilestone = async (req: Request, res: Response) => {
    try {
        const projectId = parseInt(req.params.id as string);
        const milestoneId = parseInt(req.params.milestoneId as string);
        if (isNaN(projectId) || isNaN(milestoneId)) return res.status(400).json({ message: 'Invalid ID' });

        await projectService.updateMilestone(projectId, milestoneId, req.body);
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

export const removeMilestone = async (req: Request, res: Response) => {
    try {
        const milestoneId = parseInt(req.params.milestoneId as string);
        if (isNaN(milestoneId)) return res.status(400).json({ message: 'Invalid ID' });

        await projectService.removeMilestone(milestoneId);
        res.json({ message: 'Milestone removed successfully' });
    } catch (error: any) {
        console.error('Remove Milestone Error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
