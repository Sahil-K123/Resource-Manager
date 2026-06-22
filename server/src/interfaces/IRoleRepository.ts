import { sql, poolPromise } from "../core/database";

export interface IRoleRepository {
    loadPermissionCache(): Promise<void>;
    hasPermission(roleId: number, permission: string): boolean;
    getPermissions(roleId: number): string[];
    findAll(): any;
    findProfileIdByUserId(userId: number): Promise<number | null>;
}
