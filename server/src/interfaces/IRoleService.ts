import { roleRepository } from "../repositories/RoleRepository";

export interface IRoleService {
    loadPermissionCache(): Promise<void>;
    getAllRoles(): any;
}
