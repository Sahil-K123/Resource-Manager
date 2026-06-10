export interface TimesheetEntry {
    id?: number;
    timesheet_id?: number;
    project_id: number;
    hours: number;
    activity_tags?: string;
    project_name?: string; // Hydrated for frontend
}

export interface Timesheet {
    id: number;
    employee_id: number;
    week_start_date: string | Date;
    status: 'Submitted' | 'Approved' | 'Rejected' | 'Missed';
    total_hours: number;
    created_at?: Date;
    updated_at?: Date;
    entries?: TimesheetEntry[];
    employee_name?: string; // Hydrated for frontend
}
