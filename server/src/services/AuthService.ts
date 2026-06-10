import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories/UserRepository';

export class AuthService {
    private userRepository: UserRepository;

    constructor() {
        this.userRepository = new UserRepository();
    }

    async login(username: string, password: string):Promise<{ token: string, user: any } | null> {
        const user = await this.userRepository.findByUsername(username);
        if (!user || user.status === 'Inactive') return null;

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) return null;

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET || 'fallback_secret',
            { expiresIn: '8h' }
        );

        return {
            token,
            user: { id: user.id, username: user.username, role: user.role, force_password_change: user.force_password_change }
        };
    }

    async changePassword(userId: number, newPassword: string): Promise<void> {
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(newPassword, salt);

        const { poolPromise } = require('../config/database');
        const pool = await poolPromise;
        await pool.request()
            .input('Hash', hash)
            .input('UserId', userId)
            .query('UPDATE users SET password_hash = @Hash, force_password_change = 0 WHERE id = @UserId');
    }
}
