import { sql, poolPromise } from '../config/database';
import { Timesheet, TimesheetEntry } from '../models/Timesheet';

export class TimesheetRepository {

    async create(timesheet: Timesheet, entries: TimesheetEntry[]): Promise<number> {
        const pool = await poolPromise;
        const transaction = new sql.Transaction(pool);
        
        try {
            await transaction.begin();

            const tsRequest = new sql.Request(transaction);
            const tsResult = await tsRequest
                .input('EmployeeId', sql.Int, timesheet.employee_id)
                .input('WeekStartDate', sql.Date, timesheet.week_start_date)
                .input('Status', sql.NVarChar, timesheet.status)
                .input('TotalHours', sql.Int, timesheet.total_hours)
                .query(`
                    INSERT INTO timesheets (employee_id, week_start_date, status, total_hours)
                    OUTPUT INSERTED.id
                    VALUES (@EmployeeId, @WeekStartDate, @Status, @TotalHours)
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

    async findByEmployeeAndWeek(employeeId: number, weekStartDate: string): Promise<Timesheet | null> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('EmployeeId', sql.Int, employeeId)
            .input('WeekStartDate', sql.Date, weekStartDate)
            .query(`
                SELECT * FROM timesheets 
                WHERE employee_id = @EmployeeId AND week_start_date = @WeekStartDate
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

    async findByEmployee(employeeId: number): Promise<Timesheet[]> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('EmployeeId', sql.Int, employeeId)
            .query('SELECT * FROM timesheets WHERE employee_id = @EmployeeId ORDER BY week_start_date DESC');
        return result.recordset;
    }

    async markMissedTimesheets(weekStartDate: string): Promise<number> {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('WeekStartDate', sql.Date, weekStartDate)
            .query(`
                INSERT INTO timesheets (employee_id, week_start_date, status, total_hours)
                SELECT DISTINCT a.employee_id, @WeekStartDate, 'Missed', 0
                FROM allocations a
                WHERE a.from_date <= @WeekStartDate AND (a.to_date >= @WeekStartDate OR a.to_date IS NULL)
                AND NOT EXISTS (
                    SELECT 1 FROM timesheets t 
                    WHERE t.employee_id = a.employee_id AND t.week_start_date = @WeekStartDate
                )
            `);
        return result.rowsAffected[0];
    }
}
