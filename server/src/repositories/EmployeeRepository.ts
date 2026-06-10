import { Employee } from '../models/Employee';
const { poolPromise } = require('../config/database');

export class EmployeeRepository {
    async findAll(): Promise<Employee[]> {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT e.id, e.user_id, e.department, e.manager_id, e.created_at, e.updated_at,
                   u.full_name, u.email, u.status,
                   m.full_name as manager_name
            FROM employees e
            INNER JOIN users u ON e.user_id = u.id
            LEFT JOIN employees mgr_e ON e.manager_id = mgr_e.id
            LEFT JOIN users m ON mgr_e.user_id = m.id
        `);

        return result.recordset.map((row: any) => ({
            id: row.id,
            user_id: row.user_id,
            department: row.department,
            manager_id: row.manager_id,
            created_at: row.created_at,
            updated_at: row.updated_at,
            user: {
                id: row.user_id,
                full_name: row.full_name,
                email: row.email,
                status: row.status
            },
            manager_name: row.manager_name
        }));
    }

    async findById(id: number): Promise<Employee | null> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('Id', id)
            .query(`
                SELECT e.id, e.user_id, e.department, e.manager_id, e.created_at, e.updated_at,
                       u.full_name, u.email, u.status,
                       m.full_name as manager_name
                FROM employees e
                INNER JOIN users u ON e.user_id = u.id
                LEFT JOIN employees mgr_e ON e.manager_id = mgr_e.id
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
            created_at: row.created_at,
            updated_at: row.updated_at,
            user: {
                id: row.user_id,
                full_name: row.full_name,
                email: row.email,
                status: row.status
            },
            manager_name: row.manager_name
        };
    }

    async findByUserId(userId: number): Promise<Employee | null> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('UserId', userId)
            .query(`
                SELECT e.id, e.user_id, e.department, e.manager_id, e.created_at, e.updated_at,
                       u.full_name, u.email, u.status,
                       m.full_name as manager_name
                FROM employees e
                INNER JOIN users u ON e.user_id = u.id
                LEFT JOIN employees mgr_e ON e.manager_id = mgr_e.id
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
            created_at: row.created_at,
            updated_at: row.updated_at,
            user: {
                id: row.user_id,
                full_name: row.full_name,
                email: row.email,
                status: row.status
            },
            manager_name: row.manager_name
        };
    }

    async findByManagerId(managerId: number): Promise<Employee[]> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('ManagerId', managerId)
            .query(`
                SELECT e.id, e.user_id, e.department, e.manager_id, e.created_at, e.updated_at,
                       u.full_name, u.email, u.status
                FROM employees e
                INNER JOIN users u ON e.user_id = u.id
                WHERE e.manager_id = @ManagerId
            `);

        return result.recordset.map((row: any) => ({
            id: row.id,
            user_id: row.user_id,
            department: row.department,
            manager_id: row.manager_id,
            created_at: row.created_at,
            updated_at: row.updated_at,
            user: {
                id: row.user_id,
                full_name: row.full_name,
                email: row.email,
                status: row.status
            }
        }));
    }

    async create(userId: number): Promise<number> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('UserId', userId)
            .query(`
                INSERT INTO employees (user_id) 
                OUTPUT INSERTED.id
                VALUES (@UserId)
            `);
        return result.recordset[0].id;
    }

    async update(id: number, department?: string, managerId?: number): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('Id', id)
            .input('Department', department)
            .input('ManagerId', managerId)
            .query(`
                UPDATE employees 
                SET department = ISNULL(@Department, department),
                    manager_id = ISNULL(@ManagerId, manager_id),
                    updated_at = GETDATE()
                WHERE id = @Id
            `);
    }
}
