import { TimesheetRepository } from '../repositories/TimesheetRepository';
import { AllocationRepository } from '../repositories/AllocationRepository';
import { SystemSettingsRepository } from '../repositories/SystemSettingsRepository';
import { EmployeeRepository } from '../repositories/EmployeeRepository';
import { Timesheet, TimesheetEntry } from '../models/Timesheet';
import { TimesheetStatus } from '../core/constants';
import { ITimesheetService } from "../interfaces/ITimesheetService";
import { ITimesheetRepository } from "../interfaces/ITimesheetRepository";
import { IAllocationRepository } from "../interfaces/IAllocationRepository";
import { ISystemSettingsRepository } from "../interfaces/ISystemSettingsRepository";
import { IEmployeeRepository } from "../interfaces/IEmployeeRepository";

export class TimesheetService implements ITimesheetService {
    private timesheetRepository: ITimesheetRepository;
    private allocationRepository: IAllocationRepository;
    private settingsRepository: ISystemSettingsRepository;
    private employeeRepository: IEmployeeRepository;

    constructor(
        timesheetRepository: ITimesheetRepository,
        allocationRepository: IAllocationRepository,
        settingsRepository: ISystemSettingsRepository,
        employeeRepository: IEmployeeRepository
    ) {
        this.timesheetRepository = timesheetRepository;
        this.allocationRepository = allocationRepository;
        this.settingsRepository = settingsRepository;
        this.employeeRepository = employeeRepository;
    }
    private getWeekStartDate(date: string | Date): string {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
        const monday = new Date(d.setDate(diff));
        return monday.toISOString().split('T')[0];
    }

    async submitTimesheet(profileId: number, dateStr: string, entries: TimesheetEntry[]): Promise<number> {
        const weekStartDate = this.getWeekStartDate(dateStr);
        const employee = await this.employeeRepository.findById(profileId);
        if (employee && employee.timesheet_frozen) {
            throw new Error('Your timesheet access is currently frozen. Please contact your reporting manager to restore access.');
        }
        const todayStr = new Date().toISOString().split('T')[0];
        if (weekStartDate > todayStr) {
            throw new Error('Cannot submit timesheets for future weeks');
        }
        const existing = await this.timesheetRepository.findByProfileAndWeek(profileId, weekStartDate);
        if (existing) {
            if (existing.status === TimesheetStatus.MISSED) {
                await this.timesheetRepository.delete(existing.id);
            } else {
                throw new Error('Timesheet already submitted for this week');
            }
        }
        const maxWeeklySetting = await this.settingsRepository.getSetting('MAX_WEEKLY_HOURS');
        const systemMaxHours = maxWeeklySetting ? parseInt(maxWeeklySetting, 10) : 40;

        const totalHours = entries.reduce((sum, e) => sum + e.hours, 0);
        if (totalHours > systemMaxHours) {
            throw new Error(`Total hours cannot exceed ${systemMaxHours} hours per week`);
        }
        const allocations = await this.allocationRepository.findByProfileId(profileId);
        
        for (const entry of entries) {
            const allocation = allocations.find(a => {
                if (a.project_id !== entry.project_id) return false;
                const allocStart = new Date(a.from_date).toISOString().split('T')[0];
                const allocEnd = a.to_date ? new Date(a.to_date).toISOString().split('T')[0] : '9999-12-31';
                return allocStart <= weekStartDate && allocEnd >= weekStartDate;
            });

            if (!allocation) {
                throw new Error(`Employee is not allocated to project ID ${entry.project_id} for the week of ${weekStartDate}`);
            }

            const maxHoursForProject = (allocation.utilisation_percentage / 100) * systemMaxHours;
            if (entry.hours > maxHoursForProject) {
                throw new Error(`Hours logged for project ID ${entry.project_id} (${entry.hours} hrs) exceeds the allocated limit of ${maxHoursForProject} hrs`);
            }
        }

        const timesheet: Timesheet = {
            id: 0,
            profile_id: profileId,
            week_start_date: weekStartDate,
            status: TimesheetStatus.SUBMITTED,
            total_hours: totalHours
        };

        return await this.timesheetRepository.create(timesheet, entries);
    }

    async getProfileTimesheets(profileId: number): Promise<Timesheet[]> {
        return await this.timesheetRepository.findByProfile(profileId);
    }

    async getTimesheetDetails(profileId: number, dateStr: string): Promise<Timesheet | null> {
        const weekStartDate = this.getWeekStartDate(dateStr);
        return await this.timesheetRepository.findByProfileAndWeek(profileId, weekStartDate);
    }

    async flagMissedTimesheets(weekStartDate: string): Promise<number> {
        return await this.timesheetRepository.markMissedTimesheets(weekStartDate);
    }

    async getTeamTimesheets(managerId: number, dateStr: string): Promise<any[]> {
        const weekStartDate = this.getWeekStartDate(dateStr);
        await this.flagMissedTimesheets(weekStartDate);
        return await this.timesheetRepository.findByTeamAndWeek(managerId, weekStartDate);
    }
}
