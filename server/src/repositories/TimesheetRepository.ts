import { sql, poolPromise } from '../core/database';
import { Timesheet, TimesheetEntry } from '../models/Timesheet';
import { TimesheetStatus } from '../core/constants';
import { ITimesheetRepository } from "../interfaces/ITimesheetRepository";

export class TimesheetRepository implements ITimesheetRepository {

    async create(timesheet: Timesheet, entries: TimesheetEntry[]): Promise<number> {
        const pool = await poolPromise;
        const transaction = new sql.Transaction(pool);
        
        try {
            await transaction.begin();

            const tsRequest = new sql.Request(transaction);
            const tsResult = await tsRequest
                .input('ProfileId', sql.Int, timesheet.profile_id)
                .input('WeekStartDate', sql.Date, timesheet.week_start_date)
                .input('Status', sql.NVarChar, timesheet.status)
                .input('TotalHours', sql.Int, timesheet.total_hours)
                .query(`
                    INSERT INTO timesheets (profile_id, week_start_date, status, total_hours)
                    OUTPUT INSERTED.id
                    VALUES (@ProfileId, @WeekStartDate, @Status, @TotalHours)
                `);
            
            const timesheetId = tsResult.recordset[0].id;

            for (const entry of entries) {
                const entryRequest = new sql.Request(transaction);
                await entryRequest
                    .input('TimesheetId', sql.Int, timesheetId)
                    .input('ProjectId', sql.Int, entry.project_id)
                    .input('Hours', sql.Int, entry.hours)
                    .input('ActivityTags', sql.NVarChar, entry.activity_tags || null)
                    .query(`
                        INSERT INTO timesheet_entries (timesheet_id, project_id, hours, activity_tags)
                        VALUES (@TimesheetId, @ProjectId, @Hours, @ActivityTags)
                    `);
            }

            await transaction.commit();
            return timesheetId;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    async findByProfileAndWeek(profileId: number, weekStartDate: string): Promise<Timesheet | null> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('ProfileId', sql.Int, profileId)
            .input('WeekStartDate', sql.Date, weekStartDate)
            .query(`
                SELECT * FROM timesheets 
                WHERE profile_id = @ProfileId AND week_start_date = @WeekStartDate
            `);
        
        if (result.recordset.length === 0) return null;

        const timesheet = result.recordset[0] as Timesheet;
        timesheet.entries = await this.getEntriesByTimesheetId(timesheet.id);
        return timesheet;
    }

    async getEntriesByTimesheetId(timesheetId: number): Promise<TimesheetEntry[]> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('TimesheetId', sql.Int, timesheetId)
            .query(`
                SELECT te.*, p.name as project_name 
                FROM timesheet_entries te
                INNER JOIN projects p ON te.project_id = p.id
                WHERE te.timesheet_id = @TimesheetId
            `);
        return result.recordset;
    }

    async findByProfile(profileId: number): Promise<Timesheet[]> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('ProfileId', sql.Int, profileId)
            .query('SELECT * FROM timesheets WHERE profile_id = @ProfileId ORDER BY week_start_date DESC');
        return result.recordset;
    }

    async markMissedTimesheets(weekStartDate: string): Promise<number> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('WeekStartDate', sql.Date, weekStartDate)

            .query(`
                INSERT INTO timesheets (profile_id, week_start_date, status, total_hours)
                SELECT DISTINCT a.profile_id, @WeekStartDate, '${TimesheetStatus.MISSED}', 0
                FROM allocations a
                WHERE a.from_date <= @WeekStartDate AND (a.to_date >= @WeekStartDate OR a.to_date IS NULL)
                AND NOT EXISTS (
                    SELECT 1 FROM timesheets t 
                    WHERE t.profile_id = a.profile_id AND t.week_start_date = @WeekStartDate
                )
            `);
        return result.rowsAffected[0];
    }

    async findByProjectId(projectId: number): Promise<TimesheetEntry[]> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('ProjectId', sql.Int, projectId)
            .query('SELECT * FROM timesheet_entries WHERE project_id = @ProjectId ORDER BY id DESC');
        return result.recordset;
    }

    async findByTeamAndWeek(managerId: number, weekStartDate: string): Promise<any[]> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('ManagerId', sql.Int, managerId)
            .input('WeekStartDate', sql.Date, weekStartDate)
            .query(`
                SELECT t.id, t.status, t.total_hours, t.week_start_date,
                       u.full_name as employee_name,
                       p.name as project_name,
                       te.hours
                FROM timesheets t
                JOIN employee_profiles emp ON t.profile_id = emp.id
                JOIN users u ON emp.user_id = u.id
                LEFT JOIN timesheet_entries te ON te.timesheet_id = t.id
                LEFT JOIN projects p ON te.project_id = p.id
                WHERE emp.manager_id = @ManagerId AND t.week_start_date = @WeekStartDate
            `);
        return result.recordset;
    }

    async findRecentActivityTags(profileId: number): Promise<string[]> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('ProfileId', sql.Int, profileId)
            .query(`
                SELECT te.activity_tags
                FROM timesheets t
                INNER JOIN timesheet_entries te ON t.id = te.timesheet_id
                WHERE t.profile_id = @ProfileId
                AND t.week_start_date >= DATEADD(week, -4, GETDATE())
                AND te.activity_tags IS NOT NULL AND te.activity_tags != ''
            `);
        
        const tagsSet = new Set<string>();
        result.recordset.forEach((row: any) => {
            const tags = row.activity_tags.split(',');
            tags.forEach((tag: string) => {
                const trimmed = tag.trim();
                if (trimmed) tagsSet.add(trimmed);
            });
        });
        return Array.from(tagsSet);
    }

    async delete(timesheetId: number): Promise<void> {
        const pool = await poolPromise;
        const transaction = new sql.Transaction(pool);
        
        try {
            await transaction.begin();
            const entriesRequest = new sql.Request(transaction);
            await entriesRequest
                .input('TimesheetId', sql.Int, timesheetId)
                .query(`DELETE FROM timesheet_entries WHERE timesheet_id = @TimesheetId`);
            const tsRequest = new sql.Request(transaction);
            await tsRequest
                .input('TimesheetId', sql.Int, timesheetId)
                .query(`DELETE FROM timesheets WHERE id = @TimesheetId`);

            await transaction.commit();
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }
}
