export interface User {
    id: number;
    full_name: string;
    email: string;
    username: string;
    password_hash: string;
    role: 'Admin' | 'Manager' | 'Employee';
    status?: 'Active' | 'Inactive';
    force_password_change?: boolean;
    created_at?: Date;
    updated_at?: Date;
}
