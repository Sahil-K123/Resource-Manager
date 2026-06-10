import { User } from './User';
import { EmployeeSkill } from './Skill';

export interface Employee {
    id: number;
    user_id: number;
    department?: string;
    manager_id?: number;
    created_at?: Date;
    updated_at?: Date;
    
    // Joined data from User
    user?: Partial<User>;
    
    // Joined data for Manager
    manager_name?: string;
    
    // Joined data for Skills
    skills?: EmployeeSkill[];
}
