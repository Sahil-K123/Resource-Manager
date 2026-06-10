import { sql, poolPromise } from '../config/database';
import { User } from '../models/User';

export class UserRepository {
    async findByEmail(email: string): Promise<User | null> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('Email', sql.NVarChar, email)
            .query('SELECT * FROM users WHERE email = @Email');
        
        return result.recordset[0] || null;
    }

    async findByUsername(username: string): Promise<User | null> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('Username', username)
            .query('SELECT * FROM users WHERE username = @Username');
        return result.recordset.length > 0 ? result.recordset[0] : null;
    }

    async findAll(): Promise<User[]> {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT id, full_name, email, username, role, status, force_password_change, created_at, updated_at FROM users');
        return result.recordset;
    }

    async create(user: Partial<User>): Promise<number> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('FullName', user.full_name)
            .input('Email', user.email)
            .input('Username', user.username)
            .input('PasswordHash', user.password_hash)
            .input('Role', user.role)
            .input('ForcePasswordChange', user.force_password_change ? 1 : 0)
            .query(`
                INSERT INTO users (full_name, email, username, password_hash, role, force_password_change) 
                OUTPUT INSERTED.id
                VALUES (@FullName, @Email, @Username, @PasswordHash, @Role, @ForcePasswordChange)
            `);
        return result.recordset[0].id;
    }

    async updateStatus(id: number, status: string): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('Id', id)
            .input('Status', status)
            .query('UPDATE users SET status = @Status, updated_at = GETDATE() WHERE id = @Id');
    }

    async updatePassword(id: number, passwordHash: string): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('Id', sql.Int, id)
            .input('PasswordHash', sql.NVarChar, passwordHash)
            .query('UPDATE users SET password_hash = @PasswordHash, updated_at = GETDATE() WHERE id = @Id');
    }
}
