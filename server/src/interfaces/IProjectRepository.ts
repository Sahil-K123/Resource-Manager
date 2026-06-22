import { poolPromise } from "../core/database";
import { Project, Milestone } from "../models/Project";
import { ProjectStatus, ProjectHealth, MilestoneStatus } from "../core/constants";

export interface IProjectRepository {
    findAll(): Promise<Project[]>;
    findById(id: number): Promise<Project | null>;
    create(project: Partial<Project>): Promise<number>;
    update(id: number, project: Partial<Project>): Promise<void>;
    findMilestonesByProjectId(projectId: number): Promise<Milestone[]>;
    addMilestone(milestone: Partial<Milestone>): Promise<void>;
    updateMilestone(id: number, milestone: Partial<Milestone>): Promise<void>;
    removeMilestone(id: number): Promise<void>;
    flagAtRiskProjects(): Promise<number>;
}
