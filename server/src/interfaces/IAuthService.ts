import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UserRepository } from "../repositories/UserRepository";
import { RoleRepository } from "../repositories/RoleRepository";

export interface IAuthService {
    login(username: string, password: string): Promise<{ token: string; user: any } | null>;
    changePassword(userId: number, newPassword: string): Promise<void>;
}
