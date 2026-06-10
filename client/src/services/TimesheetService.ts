import apiClient from '../utils/apiClient.js';
import type { Timesheet, TimesheetEntry } from '../../../server/src/models/Timesheet.js';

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
}
