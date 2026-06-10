export interface Skill {
    id: number;
    name: string;
    category: 'Backend' | 'Frontend' | 'DevOps' | 'QA' | 'Other';
}

export interface EmployeeSkill {
    employee_id: number;
    skill_id: number;
    proficiency: 'Beginner' | 'Intermediate' | 'Advanced';
    skill_name?: string; // Joined from skills table
    skill_category?: string; // Joined from skills table
}
