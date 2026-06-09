import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories/UserRepository';

export class AuthService {
    private userRepository: UserRepository;

    constructor() {
        this.userRepository = new UserRepository();
    }

    async login(email: string, password: string):Promise<{ token: string, user: any } | null> {
        const user = await this.userRepository.findByEmail(email);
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
            user: { id: user.id, email: user.email, role: user.role }
        };
    }

    async changePassword(userId: number, newPassword: string): Promise<void> {
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(newPassword, salt);
        await this.userRepository.updatePassword(userId, hash);
    }
}
