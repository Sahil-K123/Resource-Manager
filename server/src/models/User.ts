export interface User {
    id?: number;
    email: string;
    password_hash: string;
    role: 'Admin' | 'Manager' | 'Employee';
    status?: 'Active' | 'Inactive';
    created_at?: Date;
    updated_at?: Date;
}
