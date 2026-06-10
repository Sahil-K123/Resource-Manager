import bcrypt from 'bcrypt';
import { UserRepository } from '../repositories/UserRepository';
import { EmployeeRepository } from '../repositories/EmployeeRepository';
import { User } from '../models/User';

export class UserService {
    private userRepository: UserRepository;
    private employeeRepository: EmployeeRepository;

    constructor() {
        this.userRepository = new UserRepository();
        this.employeeRepository = new EmployeeRepository();
    }

    async getAllUsers(): Promise<User[]> {
        return await this.userRepository.findAll();
    }

    async createUser(userData: any): Promise<{ id: number; message: string }> {
        // Check if username or email already exists
        const existingEmail = await this.userRepository.findByEmail(userData.email);
        if (existingEmail) throw new Error('Email already exists');

        const existingUsername = await this.userRepository.findByUsername(userData.username);
        if (existingUsername) throw new Error('Username already exists');

        // Hash temporary password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(userData.password, salt);

        // Create user with force_password_change = true by default
        const newUserId = await this.userRepository.create({
            full_name: userData.full_name,
            email: userData.email,
            username: userData.username,
            password_hash: passwordHash,
            role: userData.role,
            force_password_change: true
        });

        // If role is Manager or Employee, create an Employee record
        if (userData.role === 'Manager' || userData.role === 'Employee') {
            await this.employeeRepository.create(newUserId);
        }

        return { id: newUserId, message: 'User created successfully' };
    }

    async deactivateUser(userId: number): Promise<void> {
        await this.userRepository.updateStatus(userId, 'Inactive');
        
        // TODO in Phase 7: if this user has an associated Employee, 
        // we also need to end all their active allocations.
    }
}
