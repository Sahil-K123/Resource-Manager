import { roleRepository } from '../repositories/RoleRepository';
import { IRoleService } from "../interfaces/IRoleService";

export class RoleService implements IRoleService {
    async loadPermissionCache(): Promise<void> {
        await roleRepository.loadPermissionCache();
    }

    async getAllRoles() {
        return await roleRepository.findAll();
    }
}
