export interface Allocation {
    id: number;
    profile_id: number;
    project_id: number;
    utilisation_percentage: number;
    from_date: Date;
    to_date: Date;
    created_at?: Date;
    updated_at?: Date;
    employee_name?: string;
    project_name?: string;
}
