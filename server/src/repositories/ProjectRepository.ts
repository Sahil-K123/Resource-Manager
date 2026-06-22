import { poolPromise } from '../core/database';
import { Project, Milestone } from '../models/Project';
import { ProjectStatus, ProjectHealth, MilestoneStatus } from '../core/constants';
import { IProjectRepository } from "../interfaces/IProjectRepository";

export class ProjectRepository implements IProjectRepository {
    
    async findAll(): Promise<Project[]> {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT 
                p.*,
                u.full_name as manager_name,
                (SELECT SUM(m.story_points) FROM milestones m WHERE m.project_id = p.id AND m.status = '${MilestoneStatus.DONE}') as completed_story_points
            FROM projects p
            LEFT JOIN employee_profiles e ON p.manager_id = e.id
            LEFT JOIN users u ON e.user_id = u.id
        `);
        return result.recordset;
    }

    async findById(id: number): Promise<Project | null> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', id)
            .query(`
                SELECT 
                    p.*,
                    u.full_name as manager_name,
                    (SELECT SUM(m.story_points) FROM milestones m WHERE m.project_id = p.id AND m.status = '${MilestoneStatus.DONE}') as completed_story_points
                FROM projects p
                LEFT JOIN employee_profiles e ON p.manager_id = e.id
                LEFT JOIN users u ON e.user_id = u.id
                WHERE p.id = @id
            `);
        return result.recordset[0] || null;
    }

    async create(project: Partial<Project>): Promise<number> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('name', project.name)
            .input('description', project.description)
            .input('start_date', project.start_date)
            .input('end_date', project.end_date)
            .input('status', project.status || ProjectStatus.PLANNED)
            .input('manager_id', project.manager_id)
            .input('total_story_points', project.total_story_points || 0)
            .query(`
                INSERT INTO projects (name, description, start_date, end_date, status, manager_id, total_story_points)
                OUTPUT INSERTED.id
                VALUES (@name, @description, @start_date, @end_date, @status, @manager_id, @total_story_points)
            `);
        return result.recordset[0].id;
    }

    async update(id: number, project: Partial<Project>): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('id', id)
            .input('name', project.name)
            .input('description', project.description)
            .input('start_date', project.start_date)
            .input('end_date', project.end_date)
            .input('status', project.status)
            .input('manager_id', project.manager_id)
            .input('total_story_points', project.total_story_points)
            .query(`
                UPDATE projects 
                SET name = @name, description = @description, start_date = @start_date, 
                    end_date = @end_date, status = @status, manager_id = @manager_id, 
                    total_story_points = @total_story_points, updated_at = GETDATE()
                WHERE id = @id
            `);
    }

    async findMilestonesByProjectId(projectId: number): Promise<Milestone[]> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('project_id', projectId)
            .query(`SELECT * FROM milestones WHERE project_id = @project_id ORDER BY due_date ASC`);
        return result.recordset;
    }

    async addMilestone(milestone: Partial<Milestone>): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('project_id', milestone.project_id)
            .input('title', milestone.title)
            .input('due_date', milestone.due_date)
            .input('story_points', milestone.story_points)
            .input('status', milestone.status || MilestoneStatus.NOT_STARTED)
            .query(`
                INSERT INTO milestones (project_id, title, due_date, story_points, status)
                VALUES (@project_id, @title, @due_date, @story_points, @status)
            `);
    }

    async updateMilestone(id: number, milestone: Partial<Milestone>): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('id', id)
            .input('title', milestone.title)
            .input('due_date', milestone.due_date)
            .input('story_points', milestone.story_points)
            .input('status', milestone.status)
            .query(`
                UPDATE milestones
                SET title = @title, due_date = @due_date, story_points = @story_points, 
                    status = @status, updated_at = GETDATE()
                WHERE id = @id
            `);
    }

    async removeMilestone(id: number): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('id', id)
            .query(`DELETE FROM milestones WHERE id = @id`);
    }

    async flagAtRiskProjects(): Promise<number> {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            UPDATE projects
            SET health_status = '${ProjectHealth.AT_RISK}', updated_at = GETDATE()
            WHERE id IN (
                SELECT DISTINCT project_id
                FROM milestones
                WHERE status != '${MilestoneStatus.DONE}' AND due_date < CAST(GETDATE() AS DATE)
            )
            AND status = '${ProjectStatus.ACTIVE}'
            AND (health_status IS NULL OR health_status != '${ProjectHealth.AT_RISK}');

            SELECT @@ROWCOUNT as count;
        `);
        return result.recordset[0]?.count || 0;
    }
}
