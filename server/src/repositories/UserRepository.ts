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
        return result.recordset[0] || null;
    }

    async updatePassword(id: number, passwordHash: string): Promise<void> {
        const pool = await poolPromise;
        await pool.request()
            .input('Id', sql.Int, id)
            .input('PasswordHash', sql.NVarChar, passwordHash)
            .query('UPDATE users SET password_hash = @PasswordHash, updated_at = GETDATE() WHERE id = @Id');
    }
}
