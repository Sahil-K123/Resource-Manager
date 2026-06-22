import { sql, poolPromise } from '../core/database';
import { User } from '../models/User';
import { IUserRepository } from "../interfaces/IUserRepository";

export class UserRepository implements IUserRepository {

    async findByUsername(username: string): Promise<User | null> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('Username', sql.NVarChar, username)
            .query(`
                SELECT u.id, u.full_name, u.email, u.username, u.password_hash,
                       u.role_id, r.name AS role, u.is_active, u.force_password_change,
                       u.created_at, u.updated_at
                FROM users u
                JOIN roles r ON r.id = u.role_id
                WHERE u.username = @Username
            `);
        return result.recordset.length > 0 ? result.recordset[0] : null;
    }

    async findByEmail(email: string): Promise<User | null> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('Email', sql.NVarChar, email)
            .query(`
                SELECT u.id, u.full_name, u.email, u.username, u.password_hash,
                       u.role_id, r.name AS role, u.is_active, u.force_password_change,
                       u.created_at, u.updated_at
                FROM users u
                JOIN roles r ON r.id = u.role_id
                WHERE u.email = @Email
            `);
        return result.recordset[0] || null;
    }

    async findAll(): Promise<User[]> {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT u.id, u.full_name, u.email, u.username,
                   u.role_id, r.name AS role, u.is_active,
                   u.force_password_change, u.created_at, u.updated_at
            FROM users u
            JOIN roles r ON r.id = u.role_id
        `);
        return result.recordset;
    }

    async findById(id: number): Promise<User | null> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('Id', sql.Int, id)
            .query(`
                SELECT u.id, u.full_name, u.email, u.username,
                       u.role_id, r.name AS role, u.is_active,
                       u.force_password_change, u.created_at, u.updated_at
                FROM users u
                JOIN roles r ON r.id = u.role_id
                WHERE u.id = @Id
            `);
        return result.recordset[0] || null;
    }

    async create(user: Partial<User>): Promise<number> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('FullName', sql.NVarChar, user.full_name)
            .input('Email', sql.NVarChar, user.email)
            .input('Username', sql.NVarChar, user.username)
            .input('PasswordHash', sql.NVarChar, user.password_hash)
            .input('RoleId', sql.Int, user.role_id)
            .input('IsActive', sql.Bit, 1)
            .input('ForcePasswordChange', sql.Bit, 1)
            .query(`
                INSERT INTO users (full_name, email, username, password_hash, role_id, is_active, force_password_change)
                OUTPUT INSERTED.id
                VALUES (@FullName, @Email, @Username, @PasswordHash, @RoleId, @IsActive, @ForcePasswordChange)
            `);
        return result.recordset[0].id;
    }

    async setActive(id: number, isActive: boolean): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('Id', sql.Int, id)
            .input('IsActive', sql.Bit, isActive ? 1 : 0)
            .query('UPDATE users SET is_active = @IsActive, updated_at = GETDATE() WHERE id = @Id');
    }

    async updatePassword(id: number, passwordHash: string): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('Id', sql.Int, id)
            .input('PasswordHash', sql.NVarChar, passwordHash)
            .query(`
                UPDATE users
                SET password_hash = @PasswordHash,
                    force_password_change = 0,
                    updated_at = GETDATE()
                WHERE id = @Id
            `);
    }

    async resetPassword(id: number, passwordHash: string): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('Id', sql.Int, id)
            .input('PasswordHash', sql.NVarChar, passwordHash)
            .query(`
                UPDATE users
                SET password_hash = @PasswordHash,
                    force_password_change = 1,
                    updated_at = GETDATE()
                WHERE id = @Id
            `);
    }

    async findByIdentifier(identifier: string): Promise<User | null> {
        const pool = await poolPromise;

        let query = `
            SELECT u.id, u.full_name, u.email, u.username, u.password_hash,
                   u.role_id, r.name AS role, u.is_active, u.force_password_change,
                   u.created_at, u.updated_at
            FROM users u
            JOIN roles r ON r.id = u.role_id
            WHERE u.username = @Identifier
        `;

        let req = pool.request().input('Identifier', sql.NVarChar, identifier);
        if (!isNaN(parseInt(identifier))) {
            query += ' OR u.id = @Id';
            req = req.input('Id', sql.Int, parseInt(identifier));
        }

        const result = await req.query(query);
        return result.recordset[0] || null;
    }
}
