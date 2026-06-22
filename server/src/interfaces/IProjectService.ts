import { ProjectRepository } from "../repositories/ProjectRepository";
import { Project, Milestone } from "../models/Project";

export interface IProjectService {
    getAllProjects(): Promise<Project[]>;
    getProjectById(id: number): Promise<Project | null>;
    createProject(project: Partial<Project>): Promise<number>;
    updateProject(id: number, project: Partial<Project>): Promise<void>;
    getMilestones(projectId: number): Promise<Milestone[]>;
    addMilestone(milestone: Partial<Milestone>): Promise<void>;
    updateMilestone(projectId: number, milestoneId: number, milestone: Partial<Milestone>): Promise<void>;
    removeMilestone(milestoneId: number): Promise<void>;
    updateHealthStatuses(): Promise<void>;
}
