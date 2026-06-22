import { Employee } from './Employee';

export interface User {
    id: number;
    full_name: string;
    email: string;
    username: string;
    password_hash: string;
    role_id: number;
    role?: 'Admin' | 'Manager' | 'Resource';  // joined from roles table
    is_active: boolean;
    force_password_change?: boolean;
    created_at?: Date;
    updated_at?: Date;
    profile?: Employee;
}
