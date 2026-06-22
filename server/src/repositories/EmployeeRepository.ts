import { Employee } from '../models/Employee';
import { sql, poolPromise } from '../core/database';
import { EmployeeStatus } from '../core/constants';
import { IEmployeeRepository } from "../interfaces/IEmployeeRepository";

export class EmployeeRepository implements IEmployeeRepository {
    async findAll(): Promise<Employee[]> {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT e.id, e.user_id, e.department, e.manager_id, e.status, e.timesheet_frozen, 
                   u.created_at, u.updated_at,
                   u.full_name, u.email, u.is_active,
                   m.full_name as manager_name
            FROM employee_profiles e
            INNER JOIN users u ON e.user_id = u.id
            LEFT JOIN employee_profiles mgr_e ON e.manager_id = mgr_e.id
            LEFT JOIN users m ON mgr_e.user_id = m.id
        `);

        return result.recordset.map((row: any) => ({
            id: row.id,
            user_id: row.user_id,
            department: row.department,
            manager_id: row.manager_id,
            status: row.status,
            created_at: row.created_at,
            updated_at: row.updated_at,
            full_name: row.full_name,
            email: row.email,
            is_active: row.is_active,
            manager_name: row.manager_name,
            timesheet_frozen: row.timesheet_frozen
        }));
    }

    async findById(id: number): Promise<Employee | null> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('Id', sql.Int, id)
            .query(`
                SELECT e.id, e.user_id, e.department, e.manager_id, e.status, e.timesheet_frozen, 
                       u.created_at, u.updated_at,
                       u.full_name, u.email, u.is_active,
                       m.full_name as manager_name
                FROM employee_profiles e
                INNER JOIN users u ON e.user_id = u.id
                LEFT JOIN employee_profiles mgr_e ON e.manager_id = mgr_e.id
                LEFT JOIN users m ON mgr_e.user_id = m.id
                WHERE e.id = @Id
            `);

        if (result.recordset.length === 0) return null;

        const row = result.recordset[0];
        return {
            id: row.id,
            user_id: row.user_id,
            department: row.department,
            manager_id: row.manager_id,
            status: row.status,
            created_at: row.created_at,
            updated_at: row.updated_at,
            full_name: row.full_name,
            email: row.email,
            is_active: row.is_active,
            manager_name: row.manager_name,
            timesheet_frozen: row.timesheet_frozen
        };
    }

    async findByUserId(userId: number): Promise<Employee | null> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('UserId', sql.Int, userId)
            .query(`
                SELECT e.id, e.user_id, e.department, e.manager_id, e.status, e.timesheet_frozen, 
                       u.created_at, u.updated_at,
                       u.full_name, u.email, u.is_active,
                       m.full_name as manager_name
                FROM employee_profiles e
                INNER JOIN users u ON e.user_id = u.id
                LEFT JOIN employee_profiles mgr_e ON e.manager_id = mgr_e.id
                LEFT JOIN users m ON mgr_e.user_id = m.id
                WHERE e.user_id = @UserId
            `);

        if (result.recordset.length === 0) return null;

        const row = result.recordset[0];
        return {
            id: row.id,
            user_id: row.user_id,
            department: row.department,
            manager_id: row.manager_id,
            status: row.status,
            created_at: row.created_at,
            updated_at: row.updated_at,
            full_name: row.full_name,
            email: row.email,
            is_active: row.is_active,
            manager_name: row.manager_name,
            timesheet_frozen: row.timesheet_frozen
        };
    }

    async findByManagerId(managerId: number): Promise<Employee[]> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('ManagerId', sql.Int, managerId)
            .query(`
                SELECT e.id, e.user_id, e.department, e.manager_id, e.status, e.timesheet_frozen, 
                       u.created_at, u.updated_at,
                       u.full_name, u.email, u.is_active
                FROM employee_profiles e
                INNER JOIN users u ON e.user_id = u.id
                WHERE e.manager_id = @ManagerId
            `);

        return result.recordset.map((row: any) => ({
            id: row.id,
            user_id: row.user_id,
            department: row.department,
            manager_id: row.manager_id,
            status: row.status,
            created_at: row.created_at,
            updated_at: row.updated_at,
            full_name: row.full_name,
            email: row.email,
            is_active: row.is_active,
            timesheet_frozen: row.timesheet_frozen
        }));
    }

    async create(userId: number): Promise<number> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('UserId', sql.Int, userId)
            .query(`
                INSERT INTO employee_profiles (user_id) 
                OUTPUT INSERTED.id
                VALUES (@UserId)
            `);
        return result.recordset[0].id;
    }

    async update(id: number, department?: string, managerId?: number, status?: string): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('Id', sql.Int, id)
            .input('Department', sql.NVarChar, department)
            .input('ManagerId', sql.Int, managerId)
            .input('Status', sql.NVarChar, status)
            .query(`
                UPDATE employee_profiles 
                SET department = ISNULL(@Department, department),
                    manager_id = ISNULL(@ManagerId, manager_id),
                    status = ISNULL(@Status, status),
                    updated_at = GETDATE()
                WHERE id = @Id
            `);
    }

    async updateStatus(id: number, status: string): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('Id', sql.Int, id)
            .input('Status', sql.NVarChar, status)
            .query('UPDATE employee_profiles SET status = @Status, updated_at = GETDATE() WHERE id = @Id');
    }

    async updateTimesheetFreezeStatus(id: number, frozen: boolean): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('Id', sql.Int, id)
            .input('Frozen', sql.Bit, frozen)
            .query('UPDATE employee_profiles SET timesheet_frozen = @Frozen, updated_at = GETDATE() WHERE id = @Id');
    }

    async updateAutomatedStatuses(): Promise<number> {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            -- Step 1: Set everyone to Bench (who isn't Inactive)
            UPDATE employee_profiles 
            SET status = '${EmployeeStatus.BENCH}' 
            WHERE status != '${EmployeeStatus.INACTIVE}';

            -- Step 2: Set Allocated for those with active projects today
            UPDATE employee_profiles 
            SET status = '${EmployeeStatus.ALLOCATED}'
            WHERE id IN (
                SELECT DISTINCT profile_id 
                FROM allocations 
                WHERE CAST(GETDATE() AS DATE) >= from_date 
                AND CAST(GETDATE() AS DATE) <= to_date
            );
            
            SELECT @@ROWCOUNT as count;
        `);
        return result.recordset[0]?.count || 0;
    }
}
