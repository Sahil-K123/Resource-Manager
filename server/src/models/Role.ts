export interface Role {
    id: number;
    name: 'Admin' | 'Manager' | 'Resource';
    permissions?: string[];
}
