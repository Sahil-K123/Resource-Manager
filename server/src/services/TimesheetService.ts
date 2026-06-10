import { TimesheetRepository } from '../repositories/TimesheetRepository';
import { AllocationRepository } from '../repositories/AllocationRepository';
import { Timesheet, TimesheetEntry } from '../models/Timesheet';

export class TimesheetService {
    private timesheetRepository: TimesheetRepository;
    private allocationRepository: AllocationRepository;

    constructor() {
        this.timesheetRepository = new TimesheetRepository();
        this.allocationRepository = new AllocationRepository();
    }

    // Helper to get the Monday of the given week
    private getWeekStartDate(date: string | Date): string {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
        const monday = new Date(d.setDate(diff));
        return monday.toISOString().split('T')[0];
    }

    async submitTimesheet(employeeId: number, dateStr: string, entries: TimesheetEntry[]): Promise<number> {
        const weekStartDate = this.getWeekStartDate(dateStr);

        // 1. Validation: Prevent future submissions
        const todayStr = new Date().toISOString().split('T')[0];
        if (weekStartDate > todayStr) {
            throw new Error('Cannot submit timesheets for future weeks');
        }

        // 2. Validation: Ensure Timesheet doesn't already exist for this week
        const existing = await this.timesheetRepository.findByEmployeeAndWeek(employeeId, weekStartDate);
        if (existing) {
            throw new Error('Timesheet already submitted for this week');
        }

        // 3. Validation: Verify <= 40 hours total limit
        const totalHours = entries.reduce((sum, e) => sum + e.hours, 0);
        if (totalHours > 40) {
            throw new Error('Total hours cannot exceed 40 hours per week');
        }

        // 4. Validation: Employee must be actively allocated to these projects during this week
        const allocations = await this.allocationRepository.findByEmployeeId(employeeId);
        
        for (const entry of entries) {
            const hasAllocation = allocations.some(a => {
                if (a.project_id !== entry.project_id) return false;
                const allocStart = new Date(a.from_date).toISOString().split('T')[0];
                const allocEnd = a.to_date ? new Date(a.to_date).toISOString().split('T')[0] : '9999-12-31';
                return allocStart <= weekStartDate && allocEnd >= weekStartDate;
            });

            if (!hasAllocation) {
                throw new Error(`Employee is not allocated to project ID ${entry.project_id} for the week of ${weekStartDate}`);
            }
        }

        const timesheet: Timesheet = {
            id: 0,
            employee_id: employeeId,
            week_start_date: weekStartDate,
            status: 'Submitted',
            total_hours: totalHours
        };

        return await this.timesheetRepository.create(timesheet, entries);
    }

    async getEmployeeTimesheets(employeeId: number): Promise<Timesheet[]> {
        return await this.timesheetRepository.findByEmployee(employeeId);
    }

    async getTimesheetDetails(employeeId: number, dateStr: string): Promise<Timesheet | null> {
        const weekStartDate = this.getWeekStartDate(dateStr);
        return await this.timesheetRepository.findByEmployeeAndWeek(employeeId, weekStartDate);
    }

    async flagMissedTimesheets(weekStartDate: string): Promise<number> {
        return await this.timesheetRepository.markMissedTimesheets(weekStartDate);
    }
}
