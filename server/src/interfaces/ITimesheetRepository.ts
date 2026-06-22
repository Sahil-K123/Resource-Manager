import { sql, poolPromise } from "../core/database";
import { Timesheet, TimesheetEntry } from "../models/Timesheet";
import { TimesheetStatus } from "../core/constants";

export interface ITimesheetRepository {
    create(timesheet: Timesheet, entries: TimesheetEntry[]): Promise<number>;
    findByProfileAndWeek(profileId: number, weekStartDate: string): Promise<Timesheet | null>;
    getEntriesByTimesheetId(timesheetId: number): Promise<TimesheetEntry[]>;
    findByProfile(profileId: number): Promise<Timesheet[]>;
    markMissedTimesheets(weekStartDate: string): Promise<number>;
    findByProjectId(projectId: number): Promise<TimesheetEntry[]>;
    findByTeamAndWeek(managerId: number, weekStartDate: string): Promise<any[]>;
    findRecentActivityTags(profileId: number): Promise<string[]>;
    delete(timesheetId: number): Promise<void>;
}
