import bcrypt from "bcrypt";
import { UserRepository } from "../repositories/UserRepository";
import { EmployeeRepository } from "../repositories/EmployeeRepository";
import { AllocationRepository } from "../repositories/AllocationRepository";
import { User } from "../models/User";
import { Role, EmployeeStatus } from "../core/constants";

export interface IUserService {
    getAllUsers(): Promise<User[]>;
    createUser(userData: any): Promise<{ id: number; message: string }>;
    deactivateUser(identifier: string | number): Promise<void>;
    reactivateUser(userId: number): Promise<void>;
    resetPassword(identifier: string, tempPassword: string): Promise<void>;
}
