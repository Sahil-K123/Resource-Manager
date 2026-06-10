import { poolPromise } from '../config/database';
import { Allocation } from '../models/Allocation';

export class AllocationRepository {
    async findAll(): Promise<Allocation[]> {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT 
                a.*,
                e.full_name as employee_name,
                p.name as project_name
            FROM allocations a
            JOIN employees emp ON a.employee_id = emp.id
            JOIN users e ON emp.user_id = e.id
            JOIN projects p ON a.project_id = p.id
        `);
        return result.recordset;
    }

    async findByEmployeeId(employeeId: number): Promise<Allocation[]> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('employee_id', employeeId)
            .query(`
                SELECT 
                    a.*,
                    p.name as project_name
                FROM allocations a
                JOIN projects p ON a.project_id = p.id
                WHERE a.employee_id = @employee_id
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
                JOIN employees emp ON a.employee_id = emp.id
                JOIN users e ON emp.user_id = e.id
                WHERE a.project_id = @project_id
            `);
        return result.recordset;
    }

    async create(allocation: Partial<Allocation>): Promise<number> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('employee_id', allocation.employee_id)
            .input('project_id', allocation.project_id)
            .input('utilisation_percentage', allocation.utilisation_percentage)
            .input('from_date', allocation.from_date)
            .input('to_date', allocation.to_date)
            .query(`
                INSERT INTO allocations (employee_id, project_id, utilisation_percentage, from_date, to_date)
                OUTPUT INSERTED.id
                VALUES (@employee_id, @project_id, @utilisation_percentage, @from_date, @to_date)
            `);
        return result.recordset[0].id;
    }

    async delete(id: number): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('id', id)
            .query(`DELETE FROM allocations WHERE id = @id`);
    }

    async getOverlappingAllocations(employeeId: number, fromDate: Date | string, toDate: Date | string): Promise<Allocation[]> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('employee_id', employeeId)
            .input('from_date', fromDate)
            .input('to_date', toDate)
            .query(`
                SELECT * FROM allocations
                WHERE employee_id = @employee_id
                AND from_date <= @to_date
                AND to_date >= @from_date
            `);
        return result.recordset;
    }
}
