import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories/UserRepository';
import { RoleRepository } from '../repositories/RoleRepository';
import { IAuthService } from "../interfaces/IAuthService";
import { IUserRepository } from "../interfaces/IUserRepository";
import { IRoleRepository } from "../interfaces/IRoleRepository";

export class AuthService implements IAuthService {
    private userRepository: IUserRepository;
    private roleRepository: IRoleRepository;

    constructor(userRepository: IUserRepository, roleRepository: IRoleRepository) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
    }

    async login(username: string, password: string): Promise<{ token: string; user: any } | null> {
        const user = await this.userRepository.findByUsername(username);
        if (!user || !user.is_active) return null;
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) return null;
        const profileId = await this.roleRepository.findProfileIdByUserId(user.id);
        const token = jwt.sign(
            {
                userId:    user.id,
                role_id:   user.role_id,
                role:      user.role,       // 'Admin' | 'Manager' | 'Resource'
                profileId: profileId        // null for Admin
            },
            process.env.JWT_SECRET || 'fallback_secret',
            { expiresIn: '8h' }
        );

        return {
            token,
            user: {
                id:                    user.id,
                username:              user.username,
                full_name:             user.full_name,
                role_id:               user.role_id,
                role:                  user.role,
                profileId:             profileId,
                force_password_change: user.force_password_change
            }
        };
    }

    async changePassword(userId: number, newPassword: string): Promise<void> {
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(newPassword, salt);
        await this.userRepository.updatePassword(userId, hash);
    }
}
