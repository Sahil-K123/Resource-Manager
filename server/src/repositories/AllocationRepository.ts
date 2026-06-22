import { poolPromise } from '../core/database';
import { Allocation } from '../models/Allocation';
import { IAllocationRepository } from "../interfaces/IAllocationRepository";

export class AllocationRepository implements IAllocationRepository {
    async findAll(): Promise<Allocation[]> {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT 
                a.*,
                e.full_name as employee_name,
                p.name as project_name
            FROM allocations a
            JOIN employee_profiles emp ON a.profile_id = emp.id
            JOIN users e ON emp.user_id = e.id
            JOIN projects p ON a.project_id = p.id
        `);
        return result.recordset;
    }

    async findById(id: number): Promise<Allocation | null> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', id)
            .query(`SELECT * FROM allocations WHERE id = @id`);
        return result.recordset[0] || null;
    }

    async findByProfileId(profileId: number): Promise<Allocation[]> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('profile_id', profileId)
            .query(`
                SELECT 
                    a.*,
                    p.name as project_name
                FROM allocations a
                JOIN projects p ON a.project_id = p.id
                WHERE a.profile_id = @profile_id
            `);
        return result.recordset;
    }

    async findByProjectId(projectId: number): Promise<Allocation[]> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('project_id', projectId)
            .query(`
                SELECT 
                    a.*,
                    e.full_name as employee_name
                FROM allocations a
                JOIN employee_profiles emp ON a.profile_id = emp.id
                JOIN users e ON emp.user_id = e.id
                WHERE a.project_id = @project_id
            `);
        return result.recordset;
    }

    async create(allocation: Partial<Allocation>): Promise<number> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('profile_id', allocation.profile_id)
            .input('project_id', allocation.project_id)
            .input('utilisation_percentage', allocation.utilisation_percentage)
            .input('from_date', allocation.from_date)
            .input('to_date', allocation.to_date)
            .query(`
                INSERT INTO allocations (profile_id, project_id, utilisation_percentage, from_date, to_date)
                OUTPUT INSERTED.id
                VALUES (@profile_id, @project_id, @utilisation_percentage, @from_date, @to_date)
            `);
        return result.recordset[0].id;
    }

    async delete(id: number): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('id', id)
            .query(`DELETE FROM allocations WHERE id = @id`);
    }

    async getOverlappingAllocations(profileId: number, fromDate: Date | string, toDate: Date | string): Promise<Allocation[]> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('profile_id', profileId)
            .input('from_date', fromDate)
            .input('to_date', toDate)
            .query(`
                SELECT * FROM allocations
                WHERE profile_id = @profile_id
                AND from_date <= @to_date
                AND to_date >= @from_date
            `);
        return result.recordset;
    }

    async endActiveAllocations(profileId: number): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('profile_id', profileId)
            .query(`
                UPDATE allocations
                SET to_date = CAST(GETDATE() AS DATE)
                WHERE profile_id = @profile_id
                AND from_date <= CAST(GETDATE() AS DATE)
                AND to_date > CAST(GETDATE() AS DATE)
            `);
    }

    async endAllocation(id: number): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('id', id)
            .query(`
                UPDATE allocations
                SET to_date = CAST(GETDATE() AS DATE)
                WHERE id = @id
            `);
    }
}
