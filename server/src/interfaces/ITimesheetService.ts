import { TimesheetRepository } from "../repositories/TimesheetRepository";
import { AllocationRepository } from "../repositories/AllocationRepository";
import { SystemSettingsRepository } from "../repositories/SystemSettingsRepository";
import { EmployeeRepository } from "../repositories/EmployeeRepository";
import { Timesheet, TimesheetEntry } from "../models/Timesheet";
import { TimesheetStatus } from "../core/constants";

export interface ITimesheetService {
    submitTimesheet(profileId: number, dateStr: string, entries: TimesheetEntry[]): Promise<number>;
    getProfileTimesheets(profileId: number): Promise<Timesheet[]>;
    getTimesheetDetails(profileId: number, dateStr: string): Promise<Timesheet | null>;
    flagMissedTimesheets(weekStartDate: string): Promise<number>;
    getTeamTimesheets(managerId: number, dateStr: string): Promise<any[]>;
}
