import { ProjectRepository } from '../repositories/ProjectRepository';
import { Project, Milestone } from '../models/Project';
import { IProjectService } from "../interfaces/IProjectService";
import { IProjectRepository } from "../interfaces/IProjectRepository";

export class ProjectService implements IProjectService {
    private projectRepository: IProjectRepository;

    constructor(projectRepository: IProjectRepository) {
        this.projectRepository = projectRepository;
    }

    async getAllProjects(): Promise<Project[]> {
        return await this.projectRepository.findAll();
    }

    async getProjectById(id: number): Promise<Project | null> {
        return await this.projectRepository.findById(id);
    }

    async createProject(project: Partial<Project>): Promise<number> {
        this.validateProjectDates(project.start_date, project.end_date);
        return await this.projectRepository.create(project);
    }

    async updateProject(id: number, project: Partial<Project>): Promise<void> {
        const existing = await this.projectRepository.findById(id);
        if (!existing) throw new Error('Project not found');

        this.validateProjectDates(
            project.start_date || existing.start_date, 
            project.end_date || existing.end_date
        );

        await this.projectRepository.update(id, project);
    }

    private validateProjectDates(startDate: Date | string | undefined, endDate: Date | string | undefined) {
        if (!startDate || !endDate) return;
        const start = new Date(startDate);
        const end = new Date(endDate);
        if (start > end) {
            throw new Error('Start date cannot be after end date');
        }
    }
    async getMilestones(projectId: number): Promise<Milestone[]> {
        return await this.projectRepository.findMilestonesByProjectId(projectId);
    }

    async addMilestone(milestone: Partial<Milestone>): Promise<void> {
        await this.validateMilestoneConstraint(milestone.project_id!, milestone);
        await this.projectRepository.addMilestone(milestone);
    }

    async updateMilestone(projectId: number, milestoneId: number, milestone: Partial<Milestone>): Promise<void> {
        await this.validateMilestoneConstraint(projectId, milestone, milestoneId);
        await this.projectRepository.updateMilestone(milestoneId, milestone);
    }

    async removeMilestone(milestoneId: number): Promise<void> {
        await this.projectRepository.removeMilestone(milestoneId);
    }

    private async validateMilestoneConstraint(projectId: number, milestoneData: Partial<Milestone>, excludeMilestoneId?: number) {
        const project = await this.projectRepository.findById(projectId);
        if (!project) throw new Error('Project not found');

        const milestones = await this.projectRepository.findMilestonesByProjectId(projectId);
        let totalPoints = 0;
        
        milestones.forEach(m => {
            if (m.id !== excludeMilestoneId) {
                totalPoints += m.story_points;
            }
        });

        if (milestoneData.story_points) {
            totalPoints += milestoneData.story_points;
        }

        if (totalPoints > project.total_story_points) {
            throw new Error('Total milestone story points cannot exceed the project total story points');
        }
        
        if (milestoneData.due_date) {
            const dueDate = new Date(milestoneData.due_date);
            const pStart = new Date(project.start_date);
            const pEnd = new Date(project.end_date);
            
            if (dueDate < pStart || dueDate > pEnd) {
                throw new Error('Milestone due date must be between the project start and end dates');
            }
        }
    }

    async updateHealthStatuses(): Promise<void> {
        try {
            console.log('Syncing project health statuses...');
            const count = await this.projectRepository.flagAtRiskProjects();
            console.log(`Successfully synced project health. At risk projects flagged: ${count}`);
        } catch (error) {
            console.error('Error syncing project health:', error);
            throw error;
        }
    }
}
