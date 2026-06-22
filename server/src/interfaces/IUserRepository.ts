import { sql, poolPromise } from "../core/database";
import { User } from "../models/User";

export interface IUserRepository {
    findByUsername(username: string): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
    findAll(): Promise<User[]>;
    findById(id: number): Promise<User | null>;
    create(user: Partial<User>): Promise<number>;
    setActive(id: number, isActive: boolean): Promise<void>;
    updatePassword(id: number, passwordHash: string): Promise<void>;
    resetPassword(id: number, passwordHash: string): Promise<void>;
    findByIdentifier(identifier: string): Promise<User | null>;
}
