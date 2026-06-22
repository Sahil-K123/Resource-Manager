import bcrypt from 'bcrypt';
import { UserRepository } from '../repositories/UserRepository';
import { EmployeeRepository } from '../repositories/EmployeeRepository';
import { AllocationRepository } from '../repositories/AllocationRepository';
import { User } from '../models/User';
import { Role, EmployeeStatus } from '../core/constants';
import { IUserService } from "../interfaces/IUserService";
import { IUserRepository } from "../interfaces/IUserRepository";
import { IEmployeeRepository } from "../interfaces/IEmployeeRepository";
import { IAllocationRepository } from "../interfaces/IAllocationRepository";

export class UserService implements IUserService {
    private userRepository: IUserRepository;
    private employeeRepository: IEmployeeRepository;
    private allocationRepository: IAllocationRepository;

    constructor(
        userRepository: IUserRepository,
        employeeRepository: IEmployeeRepository,
        allocationRepository: IAllocationRepository
    ) {
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.allocationRepository = allocationRepository;
    }

    async getAllUsers(): Promise<User[]> {
        return await this.userRepository.findAll();
    }

    async createUser(userData: any): Promise<{ id: number; message: string }> {
        const existingEmail = await this.userRepository.findByEmail(userData.email);
        if (existingEmail) throw new Error('Email already exists');

        const existingUsername = await this.userRepository.findByUsername(userData.username);
        if (existingUsername) throw new Error('Username already exists');
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(userData.password, salt);
        const roleMap: Record<string, number> = {
            [Role.ADMIN]:    1,
            [Role.MANAGER]:  2,
            [Role.EMPLOYEE]: 3,
            [Role.RESOURCE]: 3
        };
        const roleId = roleMap[userData.role];
        if (!roleId) throw new Error(`Invalid role: ${userData.role}`);
        const newUserId = await this.userRepository.create({
            full_name:             userData.full_name,
            email:                 userData.email,
            username:              userData.username,
            password_hash:         passwordHash,
            role_id:               roleId,
            force_password_change: true
        });
        if (userData.role === Role.MANAGER || userData.role === Role.EMPLOYEE || userData.role === Role.RESOURCE) {
            await this.employeeRepository.create(newUserId);
        }

        return { id: newUserId, message: 'User created successfully' };
    }

    async deactivateUser(identifier: string | number): Promise<void> {
        let user;
        if (typeof identifier === 'number') {
            user = await this.userRepository.findById(identifier);
        } else {
            user = await this.userRepository.findByIdentifier(identifier.toString());
        }

        if (!user) throw new Error('User not found');
        await this.userRepository.setActive(user.id, false);
        const employee = await this.employeeRepository.findByUserId(user.id);
        if (employee) {
            await this.allocationRepository.endActiveAllocations(employee.id);
            await this.employeeRepository.updateStatus(employee.id, EmployeeStatus.INACTIVE);
        }
    }

    async reactivateUser(userId: number): Promise<void> {
        const user = await this.userRepository.findById(userId);
        if (!user) throw new Error('User not found');

        await this.userRepository.setActive(userId, true);
    }

    async resetPassword(identifier: string, tempPassword: string): Promise<void> {
        const user = await this.userRepository.findByIdentifier(identifier);
        if (!user) throw new Error('User not found');

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(tempPassword, salt);

        await this.userRepository.resetPassword(user.id, passwordHash);
    }
}
