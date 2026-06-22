import apiClient from '../utils/apiClient.js';
export interface TimesheetEntry {
    project_id: number;
    hours: number;
    activity_tags?: string;
}

export interface Timesheet {
    id: number;
    profile_id: number;
    week_start_date: Date;
    status: string;
    entries?: TimesheetEntry[];
    total_hours?: number;
}

export class TimesheetService {
    static async submitTimesheet(weekStartDate: string, entries: TimesheetEntry[]): Promise<{ message: string, id: number }> {
        const response = await apiClient.post('/timesheets', {
            week_start_date: weekStartDate,
            entries
        });
        return response.data;
    }

    static async getMyTimesheets(): Promise<Timesheet[]> {
        const response = await apiClient.get('/timesheets/me');
        return response.data;
    }

    static async getMyTimesheetDetails(dateStr: string): Promise<Timesheet> {
        const response = await apiClient.get(`/timesheets/me/${dateStr}`);
        return response.data;
    }

    static async getTeamTimesheets(dateStr: string): Promise<any[]> {
        const response = await apiClient.get(`/timesheets/team/${dateStr}`);
        return response.data;
    }

    static async restoreTimesheetAccess(employeeId: number): Promise<{ message: string }> {
        const response = await apiClient.put(`/notifications/employees/${employeeId}/restore-timesheet`);
        return response.data;
    }
}
