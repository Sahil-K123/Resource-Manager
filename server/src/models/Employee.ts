export interface EmployeeSkill {
    skill_id: number;
    skill_name?: string;
    proficiency: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface Employee {
    id: number;
    user_id: number;
    department?: string;
    manager_id?: number;
    status: 'Bench' | 'Allocated' | 'Inactive';
    skills?: EmployeeSkill[];
    full_name?: string;
    email?: string;
    is_active?: boolean;
    created_at?: Date;
    updated_at?: Date;
    manager_name?: string;
    timesheet_frozen?: boolean;
}
