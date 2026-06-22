import { sql, poolPromise } from '../core/database';
import { IRoleRepository } from "../interfaces/IRoleRepository";

const permissionCache = new Map<number, Set<string>>();

export class RoleRepository implements IRoleRepository {

    /**
     * Loads all role-permission mappings into memory.
     * Call this once at server startup.
     */
    async loadPermissionCache(): Promise<void> {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT rp.role_id, p.name AS permission
            FROM role_permissions rp
            JOIN permissions p ON p.id = rp.permission_id
        `);

        permissionCache.clear();
        for (const row of result.recordset) {
            if (!permissionCache.has(row.role_id)) {
                permissionCache.set(row.role_id, new Set<string>());
            }
            permissionCache.get(row.role_id)!.add(row.permission);
        }

        console.log(`[RBAC] Permission cache loaded: ${result.recordset.length} mappings for ${permissionCache.size} roles.`);
    }

    /**
     * Check if a role has a specific permission.
     */
    hasPermission(roleId: number, permission: string): boolean {
        return permissionCache.get(roleId)?.has(permission) ?? false;
    }

    /**
     * Get all permissions for a given role.
     */
    getPermissions(roleId: number): string[] {
        return Array.from(permissionCache.get(roleId) ?? []);
    }

    async findAll() {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT * FROM roles ORDER BY id');
        return result.recordset;
    }

    /**
     * Find the profile_id from employee_profiles for a given user_id.
     * Returns null for Admin (no profile).
     */
    async findProfileIdByUserId(userId: number): Promise<number | null> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('UserId', sql.Int, userId)
            .query('SELECT id FROM employee_profiles WHERE user_id = @UserId');
        return result.recordset.length > 0 ? result.recordset[0].id : null;
    }
}
export const roleRepository = new RoleRepository();
